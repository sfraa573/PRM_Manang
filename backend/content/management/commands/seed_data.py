from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from content.models import (
    Agenda,
    Berita,
    Pengurus,
    Profil,
    ProgramLayanan,
    PublicationStatus,
    TautanTerkait,
)


class Command(BaseCommand):
    help = 'Create clearly labeled sample content marked as dummy.'

    def handle(self, *args, **options):
        created_count = 0
        skipped_count = 0
        now = timezone.now()

        with transaction.atomic():
            if Profil.objects.exists():
                created = False
                if not Profil.objects.filter(
                    nama='SIMULASI - Profil Contoh',
                    is_dummy=True,
                ).exists():
                    skipped_count += 1
            else:
                _, created = Profil.objects.get_or_create(
                    nama='SIMULASI - Profil Contoh',
                    is_dummy=True,
                    defaults={
                        'tagline': 'Data simulasi, bukan profil resmi.',
                        'sejarah': 'Konten contoh untuk pengembangan dan pengujian.',
                        'visi': 'Visi simulasi.',
                        'misi': 'Misi simulasi.',
                        'alamat': 'Lokasi simulasi.',
                        'email': 'contoh@example.invalid',
                        'telepon': '',
                        'logo_url': '',
                        'status': PublicationStatus.DRAFT,
                    },
                )
            created_count += created

            pengurus, created = Pengurus.objects.get_or_create(
                nama='SIMULASI - Pengurus Contoh',
                is_dummy=True,
                defaults={
                    'jabatan': 'Peran Simulasi',
                    'periode': 'Periode Contoh',
                    'biografi': (
                        'Data simulasi; bukan identitas orang atau pengurus PRM Manang.'
                    ),
                    'foto_url': '',
                    'urutan': 0,
                    'status': PublicationStatus.DRAFT,
                },
            )
            created_count += created

            program, created = ProgramLayanan.objects.get_or_create(
                nama='SIMULASI - Program Contoh',
                is_dummy=True,
                defaults={
                    'ringkasan': 'Ringkasan program simulasi.',
                    'deskripsi': 'Deskripsi contoh untuk data simulasi.',
                    'sasaran': 'Sasaran simulasi.',
                    'jadwal': 'Jadwal contoh.',
                    'gambar_url': '',
                    'penanggung_jawab': pengurus,
                    'urutan': 0,
                    'status': PublicationStatus.DRAFT,
                },
            )
            created_count += created

            _, created = Berita.objects.get_or_create(
                judul='SIMULASI - Berita Contoh',
                is_dummy=True,
                defaults={
                    'ringkasan': 'Ringkasan berita simulasi.',
                    'isi': 'Isi berita contoh; bukan informasi organisasi resmi.',
                    'gambar_url': '',
                    'penulis': pengurus,
                    'status': PublicationStatus.DRAFT,
                },
            )
            created_count += created

            agenda_mulai = now + timedelta(days=14)
            _, created = Agenda.objects.get_or_create(
                nama='SIMULASI - Agenda Contoh',
                is_dummy=True,
                defaults={
                    'deskripsi': 'Agenda contoh untuk data simulasi.',
                    'mulai_pada': agenda_mulai,
                    'selesai_pada': agenda_mulai + timedelta(hours=1),
                    'lokasi': 'Lokasi Simulasi',
                    'pendaftaran_url': '',
                    'program': program,
                    'status': PublicationStatus.DRAFT,
                },
            )
            created_count += created

            _, created = TautanTerkait.objects.get_or_create(
                nama='SIMULASI - Tautan Contoh',
                is_dummy=True,
                defaults={
                    'url': 'https://example.invalid/simulasi',
                    'deskripsi': 'Tautan contoh, bukan tautan resmi.',
                    'urutan': 0,
                    'status': PublicationStatus.DRAFT,
                },
            )
            created_count += created

        existing_count = 6 - created_count - skipped_count
        self.stdout.write(self.style.SUCCESS(
            f'Data dummy siap: {created_count} dibuat, {existing_count} sudah ada, '
            f'{skipped_count} dilewati karena Profil sudah tersedia.'
        ))
