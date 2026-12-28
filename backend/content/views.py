from django.contrib.auth import authenticate, login, logout
from django.middleware.csrf import get_token
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import (
    OpenApiParameter,
    OpenApiResponse,
    extend_schema,
    extend_schema_view,
)
from rest_framework import filters, generics, mixins, status, viewsets
from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import (
    AllowAny,
    DjangoModelPermissions,
    IsAdminUser,
)
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .models import (
    Agenda,
    Berita,
    MajelisBidang,
    Pengurus,
    PesanMasuk,
    Profil,
    ProgramLayanan,
    PublicationStatus,
    TautanTerkait,
)
from .serializers import (
    AdminAgendaSerializer,
    AdminBeritaSerializer,
    AdminDashboardSerializer,
    AdminLoginRequestSerializer,
    AdminLoginResponseSerializer,
    AdminSessionResponseSerializer,
    AdminMajelisBidangSerializer,
    AdminPengurusSerializer,
    AdminProfilSerializer,
    AdminProgramLayananSerializer,
    AdminTautanTerkaitSerializer,
    AgendaSerializer,
    BeritaSerializer,
    CsrfTokenResponseSerializer,
    MajelisBidangSerializer,
    PengurusSerializer,
    PesanMasukAdminSerializer,
    PesanReadStatusSerializer,
    PesanMasukSerializer,
    ProfilSerializer,
    ProgramLayananSerializer,
    StaffTokenObtainPairSerializer,
    TautanTerkaitSerializer,
)


class AdminModelPermissions(DjangoModelPermissions):
    perms_map = {
        'GET': ['%(app_label)s.view_%(model_name)s'],
        'OPTIONS': [],
        'HEAD': ['%(app_label)s.view_%(model_name)s'],
        'POST': ['%(app_label)s.add_%(model_name)s'],
        'PUT': ['%(app_label)s.change_%(model_name)s'],
        'PATCH': ['%(app_label)s.change_%(model_name)s'],
        'DELETE': ['%(app_label)s.delete_%(model_name)s'],
    }


class CsrfTokenView(APIView):
    authentication_classes = ()
    permission_classes = (AllowAny,)

    @extend_schema(
        tags=['Autentikasi'],
        summary='Dapatkan CSRF token untuk login session',
        responses={200: CsrfTokenResponseSerializer},
    )
    @method_decorator(ensure_csrf_cookie)
    def get(self, request):
        return Response({'csrfToken': get_token(request)})


@extend_schema(
    tags=['Autentikasi'],
    summary='Dapatkan JWT',
    description='Hanya akun staf aktif yang dapat memperoleh access dan refresh token.',
    responses={
        200: StaffTokenObtainPairSerializer,
        401: OpenApiResponse(description='Kredensial tidak valid atau akun bukan staf.'),
        429: OpenApiResponse(description='Batas login per IP terlampaui.'),
    },
)
class StaffTokenObtainPairView(TokenObtainPairView):
    serializer_class = StaffTokenObtainPairSerializer
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'jwt_login'


@extend_schema(
    tags=['Autentikasi'],
    summary='Perbarui access token',
    description='Kirim refresh token yang masih valid untuk memperoleh access token baru.',
    responses={
        200: TokenRefreshSerializer,
        401: OpenApiResponse(description='Refresh token tidak valid atau kedaluwarsa.'),
    },
)
class StaffTokenRefreshView(TokenRefreshView):
    pass


@method_decorator(csrf_protect, name='dispatch')
@extend_schema(
    tags=['Autentikasi'],
    summary='Login admin menggunakan session',
    request=AdminLoginRequestSerializer,
    responses={
        200: AdminLoginResponseSerializer,
        400: OpenApiResponse(description='Username atau password tidak valid.'),
        403: OpenApiResponse(description='Akun bukan staf atau CSRF tidak valid.'),
    },
)
class AdminLoginView(APIView):
    authentication_classes = ()
    permission_classes = (AllowAny,)

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        if not isinstance(username, str) or not username.strip() or not isinstance(password, str) or not password:
            return Response(
                {'detail': 'Username dan password wajib diisi.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(request, username=username.strip(), password=password)
        if user is None:
            return Response(
                {'detail': 'Username atau password tidak valid.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not user.is_staff:
            return Response(
                {'detail': 'Akun ini tidak memiliki akses admin.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        login(request, user)
        return Response({'authenticated': True, 'username': user.get_username()})


class AdminSessionView(APIView):
    authentication_classes = (SessionAuthentication,)
    permission_classes = (AllowAny,)

    @extend_schema(
        tags=['Autentikasi'],
        summary='Periksa session admin',
        responses={200: AdminSessionResponseSerializer},
    )
    def get(self, request):
        is_admin = request.user.is_authenticated and request.user.is_staff
        return Response({
            'authenticated': is_admin,
            'username': request.user.get_username() if is_admin else None,
        })


class AdminLogoutView(APIView):
    authentication_classes = (SessionAuthentication,)
    permission_classes = (IsAdminUser,)

    @extend_schema(
        tags=['Autentikasi'],
        summary='Logout admin dari session',
        request=OpenApiTypes.NONE,
        responses={
            204: OpenApiResponse(description='Session berhasil diakhiri.'),
            403: OpenApiResponse(description='Permission atau CSRF ditolak.'),
        },
    )
    def post(self, request):
        logout(request)
        return Response(status=status.HTTP_204_NO_CONTENT)


@extend_schema(
    tags=['Konten Publik'],
    description='Hanya menampilkan data published dan non-dummy; tidak memerlukan login.',
)
class PublishedReadOnlyModelViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = (AllowAny,)

    def get_queryset(self):
        return self.queryset.filter(
            status=PublicationStatus.PUBLISHED,
            is_dummy=False,
        )


@extend_schema_view(
    list=extend_schema(
        summary='Profil organisasi',
        description='Mengembalikan satu profil published non-dummy, atau 404 jika belum tersedia.',
        responses={
            200: ProfilSerializer,
            404: OpenApiResponse(description='Profil belum tersedia.'),
        },
    ),
)
class ProfilViewSet(PublishedReadOnlyModelViewSet):
    queryset = Profil.objects.all()
    serializer_class = ProfilSerializer

    def list(self, request, *args, **kwargs):
        profile = self.filter_queryset(self.get_queryset()).first()
        if profile is None:
            return Response(
                {'detail': 'Profil belum tersedia.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(self.get_serializer(profile).data)


class PengurusViewSet(PublishedReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer


class MajelisBidangViewSet(PublishedReadOnlyModelViewSet):
    queryset = MajelisBidang.objects.all()
    serializer_class = MajelisBidangSerializer


class ProgramLayananViewSet(PublishedReadOnlyModelViewSet):
    queryset = ProgramLayanan.objects.select_related('penanggung_jawab')
    serializer_class = ProgramLayananSerializer
    lookup_field = 'slug'


class BeritaPagination(PageNumberPagination):
    page_size = 6


@extend_schema_view(
    list=extend_schema(
        summary='Daftar berita publik',
        description=(
            'Respons menggunakan pagination dengan maksimal 6 berita per halaman. '
            'Gunakan page untuk memilih halaman dan search untuk mencari pada judul '
            'serta isi.'
        ),
    ),
)
class BeritaViewSet(PublishedReadOnlyModelViewSet):
    queryset = Berita.objects.select_related('penulis')
    serializer_class = BeritaSerializer
    lookup_field = 'slug'
    pagination_class = BeritaPagination
    filter_backends = (filters.SearchFilter,)
    search_fields = ('judul', 'isi')

    def get_queryset(self):
        return Berita.objects.published().select_related('penulis')


@extend_schema_view(
    list=extend_schema(
        summary='Daftar agenda publik',
        description=(
            'Tanpa filter waktu, daftar memuat semua agenda published non-dummy. '
            'Agenda mendatang diurutkan mulai paling dekat; agenda selesai diurutkan '
            'dari waktu selesai paling baru.'
        ),
        parameters=[
            OpenApiParameter(
                name='waktu',
                type=str,
                location=OpenApiParameter.QUERY,
                enum=['akan-datang', 'selesai'],
                description='Filter agenda berdasarkan waktu.',
            ),
        ],
        responses={
            200: AgendaSerializer(many=True),
            400: OpenApiResponse(
                description='Nilai waktu harus akan-datang atau selesai.',
            ),
        },
    ),
)
class AgendaViewSet(PublishedReadOnlyModelViewSet):
    queryset = Agenda.objects.select_related('program')
    serializer_class = AgendaSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        waktu = self.request.query_params.get('waktu')
        if waktu is None:
            return queryset

        now = timezone.now()
        if waktu == 'akan-datang':
            return queryset.filter(mulai_pada__gt=now).order_by('mulai_pada')
        if waktu == 'selesai':
            return queryset.filter(selesai_pada__lt=now).order_by('-selesai_pada')
        raise ValidationError({
            'waktu': 'Gunakan nilai "akan-datang" atau "selesai".',
        })


class TautanTerkaitViewSet(PublishedReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer


@extend_schema(
    tags=['Konten Publik'],
    summary='Kirim pesan masuk',
    description='Endpoint publik untuk mengirim pesan; dibatasi 5 request per jam per IP.',
    responses={
        201: PesanMasukSerializer,
        400: OpenApiResponse(description='Validasi data pesan gagal.'),
        429: OpenApiResponse(description='Batas pengiriman per IP terlampaui.'),
    },
)
class PesanMasukCreateView(generics.CreateAPIView):
    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukSerializer
    authentication_classes = ()
    permission_classes = (AllowAny,)
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = 'contact_message'


@extend_schema(
    tags=['Admin'],
    description=(
        'Memerlukan autentikasi dan is_staff=True; operasi pesan juga memerlukan '
        'permission model Django yang sesuai.'
    ),
)
class PesanMasukAdminViewSet(
    mixins.ListModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukAdminSerializer
    authentication_classes = (JWTAuthentication, SessionAuthentication)
    permission_classes = (IsAdminUser, AdminModelPermissions)
    http_method_names = ('get', 'patch', 'delete', 'head', 'options')

    def get_serializer_class(self):
        if self.action in {'update', 'partial_update'}:
            return PesanReadStatusSerializer
        return super().get_serializer_class()


@extend_schema(
    tags=['Admin'],
    description=(
        'Memerlukan autentikasi dan is_staff=True serta permission model Django '
        'yang sesuai untuk setiap operasi CRUD.'
    ),
)
class AdminContentViewSet(viewsets.ModelViewSet):
    authentication_classes = (JWTAuthentication, SessionAuthentication)
    permission_classes = (IsAdminUser, AdminModelPermissions)
    parser_classes = (JSONParser, FormParser, MultiPartParser)


class AdminProfilViewSet(AdminContentViewSet):
    queryset = Profil.objects.all()
    serializer_class = AdminProfilSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)


class AdminPengurusViewSet(AdminContentViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = AdminPengurusSerializer


class AdminMajelisBidangViewSet(AdminContentViewSet):
    queryset = MajelisBidang.objects.all()
    serializer_class = AdminMajelisBidangSerializer


class AdminProgramLayananViewSet(AdminContentViewSet):
    queryset = ProgramLayanan.objects.select_related('penanggung_jawab')
    serializer_class = AdminProgramLayananSerializer


class AdminBeritaViewSet(AdminContentViewSet):
    queryset = Berita.objects.select_related('penulis')
    serializer_class = AdminBeritaSerializer


class AdminAgendaViewSet(AdminContentViewSet):
    queryset = Agenda.objects.select_related('program')
    serializer_class = AdminAgendaSerializer


class AdminTautanTerkaitViewSet(AdminContentViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = AdminTautanTerkaitSerializer


@extend_schema(
    tags=['Admin'],
    summary='Ringkasan dashboard admin',
    description='Memerlukan pengguna terautentikasi dengan is_staff=True.',
    responses={
        200: AdminDashboardSerializer,
        401: OpenApiResponse(description='Autentikasi tidak diberikan atau tidak valid.'),
        403: OpenApiResponse(description='Pengguna bukan staf.'),
    },
)
class AdminDashboardView(APIView):
    authentication_classes = (JWTAuthentication, SessionAuthentication)
    permission_classes = (IsAdminUser,)

    def get(self, request):
        model_groups = (
            (Profil, 'Profil', 'nama'),
            (Pengurus, 'Pengurus', 'nama'),
            (MajelisBidang, 'Majelis dan Bidang', 'nama'),
            (ProgramLayanan, 'Program dan Layanan', 'nama'),
            (Berita, 'Berita', 'judul'),
            (Agenda, 'Agenda', 'nama'),
            (TautanTerkait, 'Tautan Terkait', 'nama'),
            (PesanMasuk, 'Pesan Masuk', 'subjek'),
        )
        activity = []
        for model, label, title_field in model_groups:
            for item in model.objects.order_by('-updated_at')[:5]:
                activity.append({
                    'type': label,
                    'title': getattr(item, title_field),
                    'updated_at': item.updated_at,
                })
        activity.sort(key=lambda item: item['updated_at'], reverse=True)

        return Response({
            'counts': {
                'berita': Berita.objects.count(),
                'program': ProgramLayanan.objects.count(),
                'agenda': Agenda.objects.count(),
                'pesan_masuk': PesanMasuk.objects.count(),
            },
            'recent_activity': activity[:8],
        })
