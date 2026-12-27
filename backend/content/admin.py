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


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ('nama', 'status', 'is_dummy', 'updated_at')
    list_filter = ('status', 'is_dummy')
    search_fields = ('nama', 'alamat', 'email')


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
    ordering = ('urutan', 'nama')


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ('judul', 'penulis', 'status', 'published_at', 'is_dummy')
    list_filter = ('status', 'is_dummy')
    search_fields = ('judul', 'ringkasan', 'isi', 'penulis__nama')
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
    readonly_fields = ('created_at', 'updated_at')
    date_hierarchy = 'created_at'


@admin.register(TautanTerkait)
class TautanTerkaitAdmin(admin.ModelAdmin):
    list_display = ('nama', 'url', 'status', 'urutan', 'is_dummy')
    list_filter = ('status', 'is_dummy')
    search_fields = ('nama', 'url', 'deskripsi')
    ordering = ('urutan', 'nama')
