from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import (
    Agenda,
    Berita,
    MajelisBidang,
    Pengurus,
    PesanMasuk,
    Profil,
    ProgramLayanan,
    TautanTerkait,
)


class CsrfTokenResponseSerializer(serializers.Serializer):
    csrfToken = serializers.CharField()


class AdminLoginRequestSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class AdminLoginResponseSerializer(serializers.Serializer):
    authenticated = serializers.BooleanField()
    username = serializers.CharField()


class AdminSessionResponseSerializer(serializers.Serializer):
    authenticated = serializers.BooleanField()
    username = serializers.CharField(allow_null=True)


class AdminDashboardCountsSerializer(serializers.Serializer):
    berita = serializers.IntegerField()
    program = serializers.IntegerField()
    agenda = serializers.IntegerField()
    pesan_masuk = serializers.IntegerField()


class AdminDashboardActivitySerializer(serializers.Serializer):
    type = serializers.CharField()
    title = serializers.CharField()
    updated_at = serializers.DateTimeField()


class AdminDashboardSerializer(serializers.Serializer):
    counts = AdminDashboardCountsSerializer()
    recent_activity = AdminDashboardActivitySerializer(many=True)


class StaffTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        if not self.user.is_staff:
            raise AuthenticationFailed('Akun ini tidak memiliki akses admin.')
        return data


class AdminContentSerializer(serializers.ModelSerializer):
    class Meta:
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class AbsoluteImageField(serializers.ImageField):
    def to_representation(self, value):
        if not value:
            return None

        url = value.url
        request = self.context.get('request')
        return request.build_absolute_uri(url) if request else url


class AdminProfilSerializer(AdminContentSerializer):
    hero_image = AbsoluteImageField(required=False)

    class Meta(AdminContentSerializer.Meta):
        model = Profil

    def validate(self, attrs):
        attrs = super().validate(attrs)
        profiles = Profil.objects.all()
        if self.instance:
            profiles = profiles.exclude(pk=self.instance.pk)
        if profiles.exists():
            raise serializers.ValidationError({
                'nama': 'Hanya boleh ada satu record Profil.',
            })
        return attrs


class AdminPengurusSerializer(AdminContentSerializer):
    foto = AbsoluteImageField(required=False)

    class Meta(AdminContentSerializer.Meta):
        model = Pengurus


class AdminMajelisBidangSerializer(AdminContentSerializer):
    class Meta(AdminContentSerializer.Meta):
        model = MajelisBidang


class AdminProgramLayananSerializer(AdminContentSerializer):
    gambar = AbsoluteImageField(required=False)

    class Meta(AdminContentSerializer.Meta):
        model = ProgramLayanan


class AdminBeritaSerializer(AdminContentSerializer):
    gambar = AbsoluteImageField(required=False)
    isi = serializers.CharField()

    class Meta(AdminContentSerializer.Meta):
        model = Berita

    def validate(self, attrs):
        attrs = super().validate(attrs)
        status = attrs.get('status', getattr(self.instance, 'status', 'draft'))
        published_at = attrs.get('published_at', getattr(self.instance, 'published_at', None))
        if status == 'published' and published_at is None:
            raise serializers.ValidationError({
                'published_at': 'Berita published wajib memiliki waktu publikasi.',
            })
        return attrs


class AdminAgendaSerializer(AdminContentSerializer):
    class Meta(AdminContentSerializer.Meta):
        model = Agenda

    def validate(self, attrs):
        attrs = super().validate(attrs)
        mulai_pada = attrs.get('mulai_pada', getattr(self.instance, 'mulai_pada', None))
        selesai_pada = attrs.get('selesai_pada', getattr(self.instance, 'selesai_pada', None))
        if mulai_pada and selesai_pada and selesai_pada < mulai_pada:
            raise serializers.ValidationError({
                'selesai_pada': 'Waktu selesai tidak boleh lebih awal dari waktu mulai.',
            })
        return attrs


class AdminTautanTerkaitSerializer(AdminContentSerializer):
    class Meta(AdminContentSerializer.Meta):
        model = TautanTerkait


class ProfilSerializer(serializers.ModelSerializer):
    hero_image = AbsoluteImageField(read_only=True)

    class Meta:
        model = Profil
        fields = (
            'id',
            'nama',
            'nama_singkat',
            'jenis',
            'organisasi_induk',
            'tagline',
            'tentang',
            'sejarah',
            'visi',
            'misi',
            'alamat',
            'email',
            'telepon',
            'logo_url',
            'jam_layanan',
            'hero_image',
            'statistik_1_label',
            'statistik_1_nilai',
            'statistik_2_label',
            'statistik_2_nilai',
            'statistik_3_label',
            'statistik_3_nilai',
            'status',
            'created_at',
            'updated_at',
        )


class PengurusSerializer(serializers.ModelSerializer):
    foto = AbsoluteImageField(read_only=True)

    class Meta:
        model = Pengurus
        fields = (
            'id',
            'nama',
            'jabatan',
            'periode',
            'biografi',
            'foto_url',
            'foto',
            'urutan',
            'status',
            'created_at',
            'updated_at',
        )


class MajelisBidangSerializer(serializers.ModelSerializer):
    class Meta:
        model = MajelisBidang
        fields = (
            'id',
            'nama',
            'deskripsi',
            'ketua',
            'sekretaris',
            'anggota_1',
            'anggota_2',
            'anggota_3',
            'urutan',
            'status',
            'created_at',
            'updated_at',
        )


class ProgramLayananSerializer(serializers.ModelSerializer):
    gambar = AbsoluteImageField(read_only=True)

    class Meta:
        model = ProgramLayanan
        fields = (
            'id',
            'nama',
            'slug',
            'ringkasan',
            'deskripsi',
            'sasaran',
            'jadwal',
            'gambar_url',
            'gambar',
            'penanggung_jawab',
            'urutan',
            'status',
            'created_at',
            'updated_at',
        )


class BeritaSerializer(serializers.ModelSerializer):
    gambar = AbsoluteImageField(read_only=True)
    isi = serializers.CharField(read_only=True)

    class Meta:
        model = Berita
        fields = (
            'id',
            'judul',
            'slug',
            'ringkasan',
            'isi',
            'gambar_url',
            'gambar',
            'penulis',
            'published_at',
            'status',
            'created_at',
            'updated_at',
        )


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = (
            'id',
            'nama',
            'deskripsi',
            'mulai_pada',
            'selesai_pada',
            'lokasi',
            'pendaftaran_url',
            'program',
            'status',
            'created_at',
            'updated_at',
        )


class PesanMasukSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = (
            'id',
            'nama_pengirim',
            'email',
            'telepon',
            'subjek',
            'isi',
            'created_at',
        )
        read_only_fields = ('id', 'created_at')

    def validate_pesan(self, value):
        pesan = value.strip()
        if len(pesan) < 10:
            raise serializers.ValidationError('Pesan harus berisi minimal 10 karakter.')
        return pesan

    def validate_isi(self, value):
        return self.validate_pesan(value)


class PesanMasukAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')


class PesanReadStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ('id', 'sudah_dibaca')
        read_only_fields = ('id',)

    def to_internal_value(self, data):
        if hasattr(data, 'keys'):
            extra_fields = set(data.keys()) - {'sudah_dibaca'}
            if extra_fields:
                raise serializers.ValidationError({
                    field: 'Field ini tidak dapat diubah.'
                    for field in extra_fields
                })
        return super().to_internal_value(data)


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = (
            'id',
            'nama',
            'url',
            'deskripsi',
            'urutan',
            'status',
            'created_at',
            'updated_at',
        )
