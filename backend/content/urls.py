from django.urls import include, path
from rest_framework.routers import SimpleRouter

from .views import (
    AdminAgendaViewSet,
    AdminBeritaViewSet,
    AdminDashboardView,
    AdminLoginView,
    AdminLogoutView,
    AdminMajelisBidangViewSet,
    AdminPengurusViewSet,
    AdminProfilViewSet,
    AdminProgramLayananViewSet,
    AdminSessionView,
    AdminTautanTerkaitViewSet,
    MajelisBidangViewSet,
    AgendaViewSet,
    BeritaViewSet,
    CsrfTokenView,
    PengurusViewSet,
    PesanMasukAdminViewSet,
    PesanMasukCreateView,
    ProfilViewSet,
    ProgramLayananViewSet,
    StaffTokenObtainPairView,
    StaffTokenRefreshView,
    TautanTerkaitViewSet,
)


public_router = SimpleRouter()
public_router.register('profil', ProfilViewSet, basename='profil')
public_router.register('pengurus', PengurusViewSet, basename='pengurus')
public_router.register('majelis', MajelisBidangViewSet, basename='majelis')
public_router.register('layanan', ProgramLayananViewSet, basename='layanan')
public_router.register('program-layanan', ProgramLayananViewSet, basename='program-layanan')
public_router.register('berita', BeritaViewSet, basename='berita')
public_router.register('agenda', AgendaViewSet, basename='agenda')
public_router.register('tautan', TautanTerkaitViewSet, basename='tautan')
public_router.register('tautan-terkait', TautanTerkaitViewSet, basename='tautan-terkait')

admin_router = SimpleRouter()
admin_router.register('profil', AdminProfilViewSet, basename='admin-profil')
admin_router.register('pengurus', AdminPengurusViewSet, basename='admin-pengurus')
admin_router.register('majelis', AdminMajelisBidangViewSet, basename='admin-majelis')
admin_router.register('program-layanan', AdminProgramLayananViewSet, basename='admin-program-layanan')
admin_router.register('berita', AdminBeritaViewSet, basename='admin-berita')
admin_router.register('agenda', AdminAgendaViewSet, basename='admin-agenda')
admin_router.register('tautan-terkait', AdminTautanTerkaitViewSet, basename='admin-tautan-terkait')
admin_router.register('pesan', PesanMasukAdminViewSet, basename='admin-pesan')
admin_router.register('pesan-masuk', PesanMasukAdminViewSet, basename='admin-pesan-masuk')

urlpatterns = [
    path('auth/csrf/', CsrfTokenView.as_view(), name='auth-csrf'),
    path('auth/login/', AdminLoginView.as_view(), name='auth-login'),
    path('auth/session/', AdminSessionView.as_view(), name='auth-session'),
    path('auth/logout/', AdminLogoutView.as_view(), name='auth-logout'),
    path('auth/token/', StaffTokenObtainPairView.as_view(), name='auth-token'),
    path('auth/token/refresh/', StaffTokenRefreshView.as_view(), name='auth-token-refresh'),
    path('pesan/', PesanMasukCreateView.as_view(), name='pesan-create'),
    path('pesan-masuk/', PesanMasukCreateView.as_view(), name='pesan-masuk-create'),
    path('admin/dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),
    path('kelola/dashboard/', AdminDashboardView.as_view(), name='kelola-dashboard'),
    path('admin/', include(admin_router.urls)),
    path('kelola/', include((admin_router.urls, 'kelola'), namespace='kelola')),
    *public_router.urls,
]
