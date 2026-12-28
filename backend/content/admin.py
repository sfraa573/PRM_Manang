from django.contrib import admin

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

admin.site.site_header = 'Admin Website PRM Manang'
admin.site.site_title = 'Admin PRM Manang'
admin.site.index_title = 'Pengelolaan Konten PRM Manang'


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ('nama', 'status', 'is_dummy', 'updated_at')
    list_filter = ('status', 'is_dummy')
    search_fields = ('nama', 'alamat', 'email')

    def has_add_permission(self, request):
        return super().has_add_permission(request) and not Profil.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ('nama', 'jabatan', 'periode', 'status', 'urutan', 'is_dummy')
    list_filter = ('status', 'periode', 'is_dummy')
    search_fields = ('nama', 'jabatan', 'periode')
    ordering = ('urutan', 'nama')


@admin.register(MajelisBidang)
class MajelisBidangAdmin(admin.ModelAdmin):
    list_display = ('nama', 'status', 'urutan', 'is_dummy', 'updated_at')
    list_filter = ('status', 'is_dummy')
    search_fields = ('nama', 'deskripsi')
    ordering = ('urutan', 'id')
    fieldsets = (
        (None, {'fields': ('nama', 'urutan', 'deskripsi')}),
        (
            'Susunan Pengurus',
            {'fields': ('ketua', 'sekretaris', ('anggota_1', 'anggota_2', 'anggota_3'))},
        ),
        ('Publikasi', {'fields': ('status', 'is_dummy')}),
    )


@admin.register(ProgramLayanan)
class ProgramLayananAdmin(admin.ModelAdmin):
    list_display = ('nama', 'penanggung_jawab', 'status', 'urutan', 'is_dummy')
    list_filter = ('status', 'is_dummy')
    search_fields = ('nama', 'ringkasan', 'deskripsi')
    prepopulated_fields = {'slug': ('nama',)}
    date_hierarchy = 'created_at'
    ordering = ('urutan', 'nama')


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ('judul', 'penulis', 'status', 'published_at', 'is_dummy')
    list_filter = ('status', 'is_dummy')
    search_fields = ('judul', 'ringkasan', 'isi', 'penulis__nama')
    prepopulated_fields = {'slug': ('judul',)}
    date_hierarchy = 'created_at'


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ('nama', 'mulai_pada', 'lokasi', 'status', 'is_dummy')
    list_filter = ('status', 'is_dummy')
    search_fields = ('nama', 'lokasi', 'deskripsi')
    date_hierarchy = 'mulai_pada'


@admin.register(PesanMasuk)
class PesanMasukAdmin(admin.ModelAdmin):
    list_display = ('subjek', 'nama_pengirim', 'email', 'sudah_dibaca', 'created_at', 'is_dummy')
    list_filter = ('sudah_dibaca', 'is_dummy')
    search_fields = ('nama_pengirim', 'email', 'subjek', 'isi')
    readonly_fields = (
        'nama_pengirim',
        'email',
        'telepon',
        'subjek',
        'isi',
        'sudah_dibaca',
        'is_dummy',
        'created_at',
        'updated_at',
    )
    date_hierarchy = 'created_at'

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(TautanTerkait)
class TautanTerkaitAdmin(admin.ModelAdmin):
    list_display = ('nama', 'url', 'status', 'urutan', 'is_dummy')
    list_filter = ('status', 'is_dummy')
    search_fields = ('nama', 'url', 'deskripsi')
    ordering = ('urutan', 'nama')
