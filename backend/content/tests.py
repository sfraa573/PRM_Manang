import json
from datetime import datetime, timedelta, timezone
from io import BytesIO, StringIO
from pathlib import Path
from tempfile import TemporaryDirectory

from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser, Permission
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.db import IntegrityError, transaction
from django.test import RequestFactory, TestCase, override_settings
from django.utils import timezone as django_timezone
from django_ckeditor_5.widgets import CKEditor5Widget
from PIL import Image
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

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


class ContentModelValidationTests(TestCase):
    def test_only_one_profile_record_can_be_saved(self):
        Profil.objects.create(nama='Profil pertama', status=PublicationStatus.PUBLISHED)
        duplicate = Profil(nama='Profil kedua', status=PublicationStatus.DRAFT)

        with self.assertRaises(ValidationError):
            duplicate.full_clean()

        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                duplicate.save()

    def test_program_slug_is_unique_and_stable(self):
        program = ProgramLayanan.objects.create(
            nama='Program Contoh',
            deskripsi='Deskripsi',
        )
        duplicate = ProgramLayanan.objects.create(
            nama='Program Contoh',
            deskripsi='Deskripsi',
        )

        self.assertEqual(program.slug, 'program-contoh')
        self.assertEqual(duplicate.slug, 'program-contoh-2')
        program.nama = 'Nama Program Baru'
        program.save()
        program.refresh_from_db()
        self.assertEqual(program.slug, 'program-contoh')

    def test_news_slug_is_unique_and_stable(self):
        berita = Berita.objects.create(judul='Berita Contoh', isi='Isi')
        duplicate = Berita.objects.create(judul='Berita Contoh', isi='Isi')

        self.assertEqual(berita.slug, 'berita-contoh')
        self.assertEqual(duplicate.slug, 'berita-contoh-2')
        berita.judul = 'Judul Baru'
        berita.save()
        berita.refresh_from_db()
        self.assertEqual(berita.slug, 'berita-contoh')

    def test_published_news_queryset_excludes_drafts_dummy_and_future(self):
        now = django_timezone.now()
        published = Berita.objects.create(
            judul='Berita Terbit',
            isi='Isi',
            status=PublicationStatus.PUBLISHED,
            published_at=now,
        )
        Berita.objects.create(
            judul='Berita Draft',
            isi='Isi',
            published_at=now,
        )
        Berita.objects.create(
            judul='Berita Dummy',
            isi='Isi',
            status=PublicationStatus.PUBLISHED,
            published_at=now,
            is_dummy=True,
        )
        Berita.objects.create(
            judul='Berita Terjadwal',
            isi='Isi',
            status=PublicationStatus.PUBLISHED,
            published_at=now + timedelta(days=1),
        )

        self.assertEqual(list(Berita.objects.published()), [published])

    def test_existing_image_urls_are_preserved(self):
        profile = Profil.objects.create(
            nama='Profil',
            logo_url='https://example.com/logo.png',
        )
        pengurus = Pengurus.objects.create(
            nama='Pengurus',
            jabatan='Ketua',
            periode='2025-2030',
            foto_url='https://example.com/foto.png',
        )
        program = ProgramLayanan.objects.create(
            nama='Program',
            deskripsi='Deskripsi',
            gambar_url='https://example.com/program.png',
        )
        berita = Berita.objects.create(
            judul='Berita',
            isi='Isi',
            gambar_url='https://example.com/berita.png',
        )

        self.assertEqual(profile.logo_url, 'https://example.com/logo.png')
        self.assertEqual(pengurus.foto_url, 'https://example.com/foto.png')
        self.assertEqual(program.gambar_url, 'https://example.com/program.png')
        self.assertEqual(berita.gambar_url, 'https://example.com/berita.png')
        self.assertFalse(profile.hero_image)
        self.assertFalse(pengurus.foto)
        self.assertFalse(program.gambar)
        self.assertFalse(berita.gambar)

    def test_published_news_requires_publication_time(self):
        berita = Berita(
            judul='Berita',
            isi='Isi berita',
            status=PublicationStatus.PUBLISHED,
        )

        with self.assertRaises(ValidationError) as error:
            berita.full_clean()

        self.assertIn('published_at', error.exception.message_dict)

    def test_agenda_end_cannot_precede_start(self):
        agenda = Agenda(
            nama='Kegiatan',
            mulai_pada=datetime(2026, 12, 5, 10, tzinfo=timezone.utc),
            selesai_pada=datetime(2026, 12, 5, 9, tzinfo=timezone.utc),
        )

        with self.assertRaises(ValidationError) as error:
            agenda.full_clean()

        self.assertIn('selesai_pada', error.exception.message_dict)

    def test_all_content_models_are_registered_in_admin(self):
        for model in (
            Profil,
            Pengurus,
            MajelisBidang,
            ProgramLayanan,
            Berita,
            Agenda,
            PesanMasuk,
            TautanTerkait,
        ):
            with self.subTest(model=model.__name__):
                self.assertIn(model, admin.site._registry)

    def test_majelis_admin_form_includes_all_officer_fields(self):
        form = admin.site._registry[MajelisBidang].get_form(None)

        for field in ('ketua', 'sekretaris', 'anggota_1', 'anggota_2', 'anggota_3'):
            with self.subTest(field=field):
                self.assertIn(field, form.base_fields)

    def test_news_admin_form_uses_configured_rich_text_editor(self):
        request = RequestFactory().get('/admin/')
        request.user = AnonymousUser()
        form = admin.site._registry[Berita].get_form(request)

        self.assertIsInstance(form.base_fields['isi'].widget, CKEditor5Widget)
        self.assertEqual(
            form.base_fields['isi'].widget.config['toolbar'],
            [
                'heading', '|', 'bold', 'italic', 'underline', '|',
                'bulletedList', 'numberedList', '|',
                'link', 'blockQuote', '|', 'undo', 'redo',
            ],
        )

    def test_admin_branding_and_model_admin_policies(self):
        self.assertEqual(admin.site.site_header, 'Admin Website PRM Manang')
        self.assertEqual(admin.site.site_title, 'Admin PRM Manang')
        self.assertEqual(admin.site.index_title, 'Pengelolaan Konten PRM Manang')

        request = RequestFactory().get('/admin/')
        request.user = get_user_model().objects.create_superuser(
            username='adminpolicy',
            email='adminpolicy@example.com',
            password='test-password',
        )

        profile_admin = admin.site._registry[Profil]
        self.assertTrue(profile_admin.has_add_permission(request))
        profile = Profil.objects.create(nama='Profil PRM Manang')
        self.assertFalse(profile_admin.has_add_permission(request))
        self.assertFalse(profile_admin.has_delete_permission(request, profile))

        berita_admin = admin.site._registry[Berita]
        self.assertEqual(berita_admin.prepopulated_fields, {'slug': ('judul',)})
        self.assertEqual(berita_admin.date_hierarchy, 'created_at')

        program_admin = admin.site._registry[ProgramLayanan]
        self.assertEqual(program_admin.prepopulated_fields, {'slug': ('nama',)})
        self.assertEqual(program_admin.date_hierarchy, 'created_at')

        pesan_admin = admin.site._registry[PesanMasuk]
        self.assertFalse(pesan_admin.has_add_permission(request))
        self.assertFalse(pesan_admin.has_change_permission(request))
        self.assertFalse(pesan_admin.has_delete_permission(request))
        for field in (
            'nama_pengirim',
            'email',
            'telepon',
            'subjek',
            'isi',
            'sudah_dibaca',
            'is_dummy',
            'created_at',
            'updated_at',
        ):
            with self.subTest(field=field):
                self.assertIn(field, pesan_admin.readonly_fields)


class PublicAPITests(TestCase):
    public_list_urls = (
        '/api/profil/',
        '/api/pengurus/',
        '/api/majelis/',
        '/api/layanan/',
        '/api/berita/',
        '/api/agenda/',
        '/api/tautan/',
    )

    def setUp(self):
        self.client = APIClient()
        published = PublicationStatus.PUBLISHED
        draft = PublicationStatus.DRAFT

        Profil.objects.create(nama='Profil publik', status=published)

        Pengurus.objects.create(
            nama='Pengurus publik',
            jabatan='Ketua',
            periode='2025-2030',
            status=published,
        )
        Pengurus.objects.create(
            nama='Pengurus draft',
            jabatan='Anggota',
            periode='2025-2030',
            status=draft,
        )
        Pengurus.objects.create(
            nama='Pengurus dummy',
            jabatan='Anggota',
            periode='2025-2030',
            status=published,
            is_dummy=True,
        )

        MajelisBidang.objects.create(
            nama='Majelis publik',
            ketua='Ketua Majelis',
            sekretaris='Sekretaris Majelis',
            anggota_1='Anggota Satu',
            anggota_2='Anggota Dua',
            anggota_3='Anggota Tiga',
            urutan=2,
            status=published,
        )
        MajelisBidang.objects.create(
            nama='Majelis draft',
            status=draft,
        )
        MajelisBidang.objects.create(
            nama='Majelis dummy',
            status=published,
            is_dummy=True,
        )

        ProgramLayanan.objects.create(
            nama='Program publik',
            deskripsi='Deskripsi program',
            status=published,
        )
        ProgramLayanan.objects.create(
            nama='Program draft',
            deskripsi='Deskripsi program',
            status=draft,
        )

        Berita.objects.create(
            judul='Berita publik',
            isi='Isi berita',
            status=published,
            published_at=django_timezone.now(),
        )
        Berita.objects.create(
            judul='Berita draft',
            isi='Isi berita',
            status=draft,
        )

        mulai_pada = django_timezone.now()
        Agenda.objects.create(
            nama='Agenda publik',
            mulai_pada=mulai_pada,
            status=published,
        )
        Agenda.objects.create(
            nama='Agenda draft',
            mulai_pada=mulai_pada,
            status=draft,
        )

        TautanTerkait.objects.create(
            nama='Tautan publik',
            url='https://example.com/publik',
            status=published,
        )
        TautanTerkait.objects.create(
            nama='Tautan draft',
            url='https://example.com/draft',
            status=draft,
        )

    def create_news(
        self,
        judul,
        isi='Isi berita',
        status=PublicationStatus.PUBLISHED,
        is_dummy=False,
    ):
        return Berita.objects.create(
            judul=judul,
            isi=isi,
            status=status,
            is_dummy=is_dummy,
            published_at=(
                django_timezone.now()
                if status == PublicationStatus.PUBLISHED
                else None
            ),
        )

    def test_public_endpoints_are_accessible_without_authentication(self):
        for url in self.public_list_urls:
            with self.subTest(url=url):
                response = self.client.get(url)
                self.assertEqual(response.status_code, 200)

    def test_public_endpoints_hide_drafts_and_dummy_records(self):
        for url in self.public_list_urls:
            with self.subTest(url=url):
                response = self.client.get(url)
                if url == '/api/profil/':
                    self.assertIsInstance(response.data, dict)
                    self.assertEqual(response.data['status'], PublicationStatus.PUBLISHED)
                    self.assertNotIn('is_dummy', response.data)
                    continue
                items = response.data['results'] if url == '/api/berita/' else response.data
                self.assertEqual(len(items), 1)
                self.assertEqual(items[0]['status'], PublicationStatus.PUBLISHED)
                self.assertNotIn('is_dummy', items[0])

    def test_profile_endpoint_returns_one_object(self):
        response = self.client.get('/api/profil/')

        self.assertEqual(response.status_code, 200)
        self.assertIsInstance(response.data, dict)
        self.assertEqual(response.data['nama'], 'Profil publik')

    def test_majelis_endpoint_orders_items_by_order_then_id(self):
        MajelisBidang.objects.create(
            nama='Bidang urutan pertama',
            urutan=1,
            status=PublicationStatus.PUBLISHED,
        )
        MajelisBidang.objects.create(
            nama='Bidang urutan kedua',
            urutan=2,
            status=PublicationStatus.PUBLISHED,
        )

        response = self.client.get('/api/majelis/')

        self.assertEqual(
            [item['nama'] for item in response.data],
            ['Bidang urutan pertama', 'Majelis publik', 'Bidang urutan kedua'],
        )

    def test_majelis_endpoint_includes_structured_officer_fields(self):
        response = self.client.get('/api/majelis/')
        majelis = next(item for item in response.data if item['nama'] == 'Majelis publik')

        self.assertEqual(majelis['ketua'], 'Ketua Majelis')
        self.assertEqual(majelis['sekretaris'], 'Sekretaris Majelis')
        self.assertEqual(majelis['anggota_1'], 'Anggota Satu')
        self.assertEqual(majelis['anggota_2'], 'Anggota Dua')
        self.assertEqual(majelis['anggota_3'], 'Anggota Tiga')

    def test_program_detail_uses_slug_not_primary_key(self):
        program = ProgramLayanan.objects.get(nama='Program publik')

        detail_response = self.client.get(f'/api/layanan/{program.slug}/')
        pk_response = self.client.get(f'/api/layanan/{program.pk}/')
        legacy_alias_response = self.client.get(
            f'/api/program-layanan/{program.slug}/',
        )

        self.assertEqual(detail_response.status_code, 200)
        self.assertEqual(detail_response.data['slug'], program.slug)
        self.assertEqual(pk_response.status_code, 404)
        self.assertEqual(legacy_alias_response.status_code, 200)

    def test_news_detail_uses_slug_and_hides_unpublishable_news(self):
        published = Berita.objects.get(judul='Berita publik')
        draft = Berita.objects.get(judul='Berita draft')
        dummy = self.create_news('Berita dummy detail', is_dummy=True)
        future = Berita.objects.create(
            judul='Berita mendatang',
            isi='Belum boleh dipublikasikan',
            status=PublicationStatus.PUBLISHED,
            published_at=django_timezone.now() + timedelta(days=1),
        )

        response = self.client.get(f'/api/berita/{published.slug}/')
        future_detail = self.client.get(f'/api/berita/{future.slug}/')
        draft_detail = self.client.get(f'/api/berita/{draft.slug}/')
        dummy_detail = self.client.get(f'/api/berita/{dummy.slug}/')
        pk_detail = self.client.get(f'/api/berita/{published.pk}/')
        listing = self.client.get('/api/berita/')
        listed_ids = [item['id'] for item in listing.data['results']]

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['slug'], published.slug)
        self.assertEqual(future_detail.status_code, 404)
        self.assertEqual(draft_detail.status_code, 404)
        self.assertEqual(dummy_detail.status_code, 404)
        self.assertEqual(pk_detail.status_code, 404)
        self.assertNotIn(future.pk, listed_ids)

    def test_news_api_preserves_rich_text_html(self):
        html_content = '<h2>Informasi</h2><p>Berita <strong>penting</strong>.</p>'
        berita = self.create_news('Berita HTML', isi=html_content)

        response = self.client.get(f'/api/berita/{berita.slug}/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['isi'], html_content)

    def test_news_pagination_supports_page_numbers(self):
        for index in range(7):
            self.create_news(f'Berita halaman {index}')

        first_page = self.client.get('/api/berita/?page=1')
        second_page = self.client.get('/api/berita/?page=2')

        self.assertEqual(first_page.status_code, 200)
        self.assertEqual(first_page.data['count'], 8)
        self.assertEqual(len(first_page.data['results']), 6)
        self.assertIsNotNone(first_page.data['next'])
        self.assertEqual(len(second_page.data['results']), 2)
        self.assertIsNotNone(second_page.data['previous'])

    def test_news_page_contains_at_most_six_results(self):
        for index in range(8):
            self.create_news(f'Berita batas halaman {index}')

        response = self.client.get('/api/berita/?page=1&page_size=100')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data['results']), 6)

    def test_news_search_results_are_paginated(self):
        for index in range(7):
            self.create_news(f'Berita PencarianBerhalaman {index}')

        first_page = self.client.get(
            '/api/berita/?search=PencarianBerhalaman&page=1',
        )
        second_page = self.client.get(
            '/api/berita/?search=PencarianBerhalaman&page=2',
        )

        self.assertEqual(first_page.data['count'], 7)
        self.assertEqual(len(first_page.data['results']), 6)
        self.assertEqual(len(second_page.data['results']), 1)

    def test_news_search_matches_title(self):
        berita = self.create_news('PencarianJudulUnik dalam judul')

        response = self.client.get('/api/berita/?search=PencarianJudulUnik')

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.data['results']], [berita.pk])

    def test_news_search_matches_body(self):
        berita = self.create_news('Judul lain', isi='Isi PencarianIsiUnik berita')

        response = self.client.get('/api/berita/?search=PencarianIsiUnik')

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.data['results']], [berita.pk])

    def test_news_search_excludes_drafts_and_dummy_records(self):
        berita_publik = self.create_news(
            'PencarianAman publik',
            isi='Isi PencarianAman publik',
        )
        self.create_news(
            'PencarianAman draft',
            status=PublicationStatus.DRAFT,
        )
        self.create_news(
            'PencarianAman dummy',
            is_dummy=True,
        )

        response = self.client.get('/api/berita/?search=PencarianAman')

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.data['results']], [berita_publik.pk])

    def test_agenda_filter_shows_future_events_in_start_order(self):
        now = django_timezone.now()
        Agenda.objects.create(
            nama='Agenda mendatang jauh',
            mulai_pada=now + timedelta(days=5),
            status=PublicationStatus.PUBLISHED,
        )
        Agenda.objects.create(
            nama='Agenda mendatang dekat',
            mulai_pada=now + timedelta(days=2),
            status=PublicationStatus.PUBLISHED,
        )
        Agenda.objects.create(
            nama='Agenda sedang berlangsung',
            mulai_pada=now - timedelta(hours=1),
            selesai_pada=now + timedelta(hours=1),
            status=PublicationStatus.PUBLISHED,
        )
        Agenda.objects.create(
            nama='Agenda mendatang draft',
            mulai_pada=now + timedelta(days=1),
            status=PublicationStatus.DRAFT,
        )
        Agenda.objects.create(
            nama='Agenda mendatang dummy',
            mulai_pada=now + timedelta(days=1),
            status=PublicationStatus.PUBLISHED,
            is_dummy=True,
        )

        response = self.client.get('/api/agenda/?waktu=akan-datang')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [item['nama'] for item in response.data],
            ['Agenda mendatang dekat', 'Agenda mendatang jauh'],
        )

    def test_agenda_filter_shows_finished_events_in_recent_order(self):
        now = django_timezone.now()
        Agenda.objects.create(
            nama='Agenda selesai lama',
            mulai_pada=now - timedelta(days=4),
            selesai_pada=now - timedelta(days=3),
            status=PublicationStatus.PUBLISHED,
        )
        Agenda.objects.create(
            nama='Agenda selesai baru',
            mulai_pada=now - timedelta(days=2),
            selesai_pada=now - timedelta(days=1),
            status=PublicationStatus.PUBLISHED,
        )
        Agenda.objects.create(
            nama='Agenda selesai draft',
            mulai_pada=now - timedelta(days=2),
            selesai_pada=now - timedelta(days=1),
            status=PublicationStatus.DRAFT,
        )
        Agenda.objects.create(
            nama='Agenda selesai dummy',
            mulai_pada=now - timedelta(days=2),
            selesai_pada=now - timedelta(days=1),
            status=PublicationStatus.PUBLISHED,
            is_dummy=True,
        )
        Agenda.objects.create(
            nama='Agenda sedang berlangsung',
            mulai_pada=now - timedelta(hours=1),
            selesai_pada=now + timedelta(hours=1),
            status=PublicationStatus.PUBLISHED,
        )

        response = self.client.get('/api/agenda/?waktu=selesai')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [item['nama'] for item in response.data],
            ['Agenda selesai baru', 'Agenda selesai lama'],
        )

    def test_agenda_filter_rejects_unknown_values(self):
        response = self.client.get('/api/agenda/?waktu=tidak-valid')

        self.assertEqual(response.status_code, 400)
        self.assertIn('waktu', response.data)


class ProfilMissingAPITests(TestCase):
    def test_missing_profile_returns_clear_not_found_response(self):
        response = APIClient().get('/api/profil/')

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.data['detail'], 'Profil belum tersedia.')


class PesanMasukAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.pesan = PesanMasuk.objects.create(
            nama_pengirim='Pengirim',
            email='pengirim@example.com',
            subjek='Pertanyaan',
            isi='Isi pesan',
        )

    def test_visitor_can_submit_a_message(self):
        response = self.client.post(
            '/api/pesan/',
            {
                'nama_pengirim': 'Pengunjung',
                'email': 'pengunjung@example.com',
                'telepon': '08123456789',
                'subjek': 'Permohonan informasi',
                'isi': 'Mohon informasi kegiatan.',
            },
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(PesanMasuk.objects.count(), 2)
        pesan = PesanMasuk.objects.get(pk=response.data['id'])
        self.assertFalse(pesan.sudah_dibaca)
        self.assertFalse(pesan.is_dummy)
        self.assertNotIn('sudah_dibaca', response.data)
        self.assertNotIn('is_dummy', response.data)

    def test_public_message_requires_ten_non_whitespace_characters(self):
        payload = {
            'nama_pengirim': 'Pengunjung',
            'subjek': 'Pertanyaan',
            'isi': ' 123456789 ',
        }
        short_response = self.client.post('/api/pesan/', payload, format='json')
        self.assertEqual(short_response.status_code, 400)
        self.assertIn('isi', short_response.data)

        payload['isi'] = ' 1234567890 '
        valid_response = self.client.post('/api/pesan/', payload, format='json')
        self.assertEqual(valid_response.status_code, 201)
        self.assertEqual(
            PesanMasuk.objects.get(pk=valid_response.data['id']).isi,
            '1234567890',
        )

    def test_public_message_endpoint_does_not_allow_reading_messages(self):
        response = self.client.get('/api/pesan/')

        self.assertEqual(response.status_code, 405)

    def test_unauthenticated_visitor_cannot_manage_messages(self):
        response = self.client.get('/api/kelola/pesan/')
        delete_response = self.client.delete(f'/api/kelola/pesan/{self.pesan.pk}/')

        self.assertEqual(response.status_code, 401)
        self.assertEqual(delete_response.status_code, 401)

    def test_non_staff_cannot_manage_messages(self):
        non_staff = get_user_model().objects.create_user(
            username='messageviewer',
            password='test-password',
        )
        self.client.force_login(non_staff)

        response = self.client.get('/api/kelola/pesan/')
        delete_response = self.client.delete(f'/api/kelola/pesan/{self.pesan.pk}/')

        self.assertEqual(response.status_code, 403)
        self.assertEqual(delete_response.status_code, 403)

    def test_staff_without_delete_permission_cannot_delete_messages(self):
        staff_user = get_user_model().objects.create_user(
            username='messagestaff',
            password='test-password',
            is_staff=True,
        )
        staff_user.user_permissions.add(
            Permission.objects.get(codename='view_pesanmasuk'),
            Permission.objects.get(codename='change_pesanmasuk'),
        )
        self.client.force_login(staff_user)

        response = self.client.delete(f'/api/kelola/pesan/{self.pesan.pk}/')

        self.assertEqual(response.status_code, 403)
        self.assertTrue(PesanMasuk.objects.filter(pk=self.pesan.pk).exists())

    def test_authenticated_admin_can_read_and_update_messages(self):
        admin_user = get_user_model().objects.create_superuser(
            username='apiadmin',
            email='admin@example.com',
            password='test-password',
        )
        self.client.force_login(admin_user)

        list_response = self.client.get('/api/kelola/pesan/')
        self.assertEqual(list_response.status_code, 200)
        self.assertEqual(len(list_response.data), 1)

        update_response = self.client.patch(
            f'/api/kelola/pesan/{self.pesan.pk}/',
            {'sudah_dibaca': True},
            format='json',
        )
        self.assertEqual(update_response.status_code, 200)
        self.assertEqual(update_response.data['id'], self.pesan.pk)
        self.pesan.refresh_from_db()
        self.assertTrue(self.pesan.sudah_dibaca)

        content_update = self.client.patch(
            f'/api/kelola/pesan/{self.pesan.pk}/',
            {'isi': 'Diubah staf'},
            format='json',
        )
        put_response = self.client.put(
            f'/api/kelola/pesan/{self.pesan.pk}/',
            {'isi': 'Diubah dengan PUT'},
            format='json',
        )
        delete_response = self.client.delete(f'/api/kelola/pesan/{self.pesan.pk}/')
        create_response = self.client.post('/api/kelola/pesan/', {}, format='json')

        self.assertEqual(content_update.status_code, 400)
        self.assertEqual(put_response.status_code, 405)
        self.assertEqual(delete_response.status_code, 204)
        self.assertEqual(create_response.status_code, 405)
        self.assertFalse(PesanMasuk.objects.filter(pk=self.pesan.pk).exists())

    def test_legacy_public_message_endpoint_remains_available(self):
        response = self.client.post(
            '/api/pesan-masuk/',
            {
                'nama_pengirim': 'Pengunjung',
                'subjek': 'Pertanyaan',
                'isi': 'Mohon informasi kegiatan.',
            },
            format='json',
        )

        self.assertEqual(response.status_code, 201)

class AdminAuthenticationAPITests(TestCase):
    def setUp(self):
        self.client = APIClient(enforce_csrf_checks=True)

    def test_staff_login_requires_csrf_and_creates_admin_session(self):
        admin_user = get_user_model().objects.create_superuser(
            username='sessionadmin',
            email='sessionadmin@example.com',
            password='test-password',
        )
        csrf_response = self.client.get('/api/auth/csrf/')
        csrf_token = csrf_response.data['csrfToken']
        login_payload = {'username': admin_user.username, 'password': 'test-password'}

        rejected = self.client.post('/api/auth/login/', login_payload, format='json')
        self.assertEqual(rejected.status_code, 403)

        login_response = self.client.post(
            '/api/auth/login/',
            login_payload,
            format='json',
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(login_response.status_code, 200)

        session_response = self.client.get('/api/auth/session/')
        self.assertTrue(session_response.data['authenticated'])
        self.assertEqual(session_response.data['username'], admin_user.username)

        refreshed_csrf = self.client.get('/api/auth/csrf/').data['csrfToken']
        logout_response = self.client.post(
            '/api/auth/logout/',
            {},
            format='json',
            HTTP_X_CSRFTOKEN=refreshed_csrf,
        )
        self.assertEqual(logout_response.status_code, 204)
        self.assertFalse(self.client.get('/api/auth/session/').data['authenticated'])

    def test_non_staff_user_cannot_log_in_to_admin(self):
        user = get_user_model().objects.create_user(
            username='regularuser',
            password='test-password',
        )
        csrf_token = self.client.get('/api/auth/csrf/').data['csrfToken']

        response = self.client.post(
            '/api/auth/login/',
            {'username': user.username, 'password': 'test-password'},
            format='json',
            HTTP_X_CSRFTOKEN=csrf_token,
        )

        self.assertEqual(response.status_code, 403)
        self.assertFalse(self.client.get('/api/auth/session/').data['authenticated'])


class AdminContentAPITests(TestCase):
    endpoint_payloads = (
        ('profil', {'nama': 'Profil API'}),
        ('pengurus', {'nama': 'Pengurus API', 'jabatan': 'Ketua', 'periode': '2025-2030'}),
        ('majelis', {
            'nama': 'Majelis API',
            'deskripsi': 'Deskripsi majelis',
            'ketua': 'Ketua Majelis',
            'sekretaris': 'Sekretaris Majelis',
            'anggota_1': 'Anggota Majelis',
        }),
        ('program-layanan', {'nama': 'Program API', 'deskripsi': 'Deskripsi program'}),
        ('berita', {'judul': 'Berita API', 'isi': 'Isi berita'}),
        ('agenda', {'nama': 'Agenda API', 'mulai_pada': '2026-12-05T10:00:00+07:00'}),
        ('tautan-terkait', {'nama': 'Tautan API', 'url': 'https://example.com'}),
    )

    def setUp(self):
        self.client = APIClient()
        self.admin_user = get_user_model().objects.create_superuser(
            username='contentadmin',
            email='contentadmin@example.com',
            password='test-password',
        )
        self.client.force_login(self.admin_user)

    def test_admin_content_endpoints_reject_anonymous_and_non_staff_users(self):
        anonymous_client = APIClient()
        anonymous_response = anonymous_client.get('/api/kelola/profil/')
        self.assertEqual(anonymous_response.status_code, 401)

        staff_user = get_user_model().objects.create_user(
            username='staffwithoutperms',
            password='test-password',
            is_staff=True,
        )
        staff_client = APIClient()
        staff_client.force_login(staff_user)
        staff_response = staff_client.get('/api/kelola/profil/')
        self.assertEqual(staff_response.status_code, 403)

    def test_admin_can_create_update_and_delete_each_content_model(self):
        for endpoint, payload in self.endpoint_payloads:
            with self.subTest(endpoint=endpoint):
                url = f'/api/kelola/{endpoint}/'
                create_response = self.client.post(url, payload, format='json')
                self.assertEqual(create_response.status_code, 201, create_response.data)

                detail_url = f'{url}{create_response.data["id"]}/'
                update_response = self.client.patch(
                    detail_url,
                    {'is_dummy': True},
                    format='json',
                )
                self.assertEqual(update_response.status_code, 200, update_response.data)
                self.assertTrue(update_response.data['is_dummy'])

                delete_response = self.client.delete(detail_url)
                self.assertEqual(delete_response.status_code, 204)

    def test_admin_dashboard_returns_counts_and_recent_activity(self):
        Profil.objects.create(nama='Profil terbaru')

        response = self.client.get('/api/kelola/dashboard/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['counts']['berita'], 0)
        self.assertEqual(response.data['counts']['pesan_masuk'], 0)
        self.assertEqual(response.data['recent_activity'][0]['title'], 'Profil terbaru')

    def test_admin_serializers_keep_model_validation(self):
        berita_response = self.client.post(
            '/api/kelola/berita/',
            {'judul': 'Berita tanpa tanggal', 'isi': 'Isi', 'status': 'published'},
            format='json',
        )
        self.assertEqual(berita_response.status_code, 400)
        self.assertIn('published_at', berita_response.data)

        agenda_response = self.client.post(
            '/api/kelola/agenda/',
            {
                'nama': 'Agenda tidak valid',
                'mulai_pada': '2026-12-05T10:00:00+07:00',
                'selesai_pada': '2026-12-05T09:00:00+07:00',
            },
            format='json',
        )
        self.assertEqual(agenda_response.status_code, 400)
        self.assertIn('selesai_pada', agenda_response.data)

    def test_news_admin_accepts_multipart_image_upload_and_returns_absolute_url(self):
        image_buffer = BytesIO()
        Image.new('RGB', (1, 1), color='red').save(image_buffer, format='PNG')
        image = SimpleUploadedFile(
            'cover.png',
            image_buffer.getvalue(),
            content_type='image/png',
        )
        html_content = '<p>Isi <strong>berita</strong>.</p>'

        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                response = self.client.post(
                    '/api/kelola/berita/',
                    {
                        'judul': 'Berita dengan sampul',
                        'isi': html_content,
                        'status': PublicationStatus.PUBLISHED,
                        'published_at': django_timezone.now().isoformat(),
                        'gambar': image,
                    },
                    format='multipart',
                )

                self.assertEqual(response.status_code, 201, response.data)
                self.assertTrue(response.data['gambar'].startswith('http://testserver/media/'))
                self.assertTrue((Path(media_root) / 'berita' / 'cover.png').is_file())

                detail = self.client.get(f'/api/berita/{response.data["slug"]}/')

        self.assertEqual(detail.status_code, 200)
        self.assertTrue(detail.data['gambar'].startswith('http://testserver/media/'))
        self.assertEqual(detail.data['isi'], html_content)

    def test_all_public_image_fields_return_absolute_urls(self):
        image_buffer = BytesIO()
        Image.new('RGB', (1, 1), color='blue').save(image_buffer, format='PNG')
        image_data = image_buffer.getvalue()

        def image_upload(name):
            return SimpleUploadedFile(
                name,
                image_data,
                content_type='image/png',
            )

        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                profile_response = self.client.post(
                    '/api/kelola/profil/',
                    {
                        'nama': 'Profil gambar',
                        'status': PublicationStatus.PUBLISHED,
                        'hero_image': image_upload('hero.png'),
                    },
                    format='multipart',
                )
                profile_update_response = self.client.patch(
                    f'/api/kelola/profil/{profile_response.data["id"]}/',
                    {'hero_image': image_upload('hero-updated.png')},
                    format='multipart',
                )
                person_response = self.client.post(
                    '/api/kelola/pengurus/',
                    {
                        'nama': 'Pengurus gambar',
                        'jabatan': 'Ketua',
                        'periode': '2025-2030',
                        'status': PublicationStatus.PUBLISHED,
                        'foto': image_upload('person.png'),
                    },
                    format='multipart',
                )
                program_response = self.client.post(
                    '/api/kelola/program-layanan/',
                    {
                        'nama': 'Program gambar',
                        'deskripsi': 'Deskripsi.',
                        'status': PublicationStatus.PUBLISHED,
                        'gambar': image_upload('program.png'),
                    },
                    format='multipart',
                )

                self.assertEqual(profile_response.status_code, 201, profile_response.data)
                self.assertEqual(profile_update_response.status_code, 200, profile_update_response.data)
                self.assertTrue(profile_update_response.data['hero_image'].endswith('/hero-updated.png'))
                self.assertEqual(person_response.status_code, 201, person_response.data)
                self.assertEqual(program_response.status_code, 201, program_response.data)

                profile = self.client.get('/api/profil/').data
                person = self.client.get('/api/pengurus/').data[0]
                program = self.client.get('/api/layanan/').data[0]

        for image_url in (profile['hero_image'], person['foto'], program['gambar']):
            self.assertTrue(image_url.startswith('http://testserver/media/'))


class JWTTokenIssuanceAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_staff_can_obtain_and_refresh_tokens(self):
        admin_user = get_user_model().objects.create_superuser(
            username='jwtadmin',
            email='jwtadmin@example.com',
            password='test-password',
        )
        token_response = self.client.post(
            '/api/auth/token/',
            {'username': admin_user.username, 'password': 'test-password'},
            format='json',
        )

        self.assertEqual(token_response.status_code, 200)
        self.assertIn('access', token_response.data)
        self.assertIn('refresh', token_response.data)

        refresh_response = self.client.post(
            '/api/auth/token/refresh/',
            {'refresh': token_response.data['refresh']},
            format='json',
        )
        self.assertEqual(refresh_response.status_code, 200)
        self.assertIn('access', refresh_response.data)

    def test_invalid_credentials_do_not_issue_tokens(self):
        get_user_model().objects.create_superuser(
            username='jwtinvalid',
            email='jwtinvalid@example.com',
            password='test-password',
        )

        response = self.client.post(
            '/api/auth/token/',
            {'username': 'jwtinvalid', 'password': 'wrong-password'},
            format='json',
        )

        self.assertEqual(response.status_code, 401)


@override_settings(
    CACHES={
        'default': {
            'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
            'LOCATION': 'prm-throttling-tests',
        },
    },
)
class APIThrottlingAPITests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()

    def submit_message(self, remote_addr='192.0.2.10'):
        return self.client.post(
            '/api/pesan/',
            {
                'nama_pengirim': 'Pengunjung',
                'email': 'visitor@example.com',
                'subjek': 'Pertanyaan',
                'isi': 'Mohon informasi.',
            },
            format='json',
            REMOTE_ADDR=remote_addr,
        )

    def test_message_submission_is_allowed_five_times_per_hour(self):
        for _ in range(5):
            with self.subTest(request_number=_ + 1):
                response = self.submit_message()
                self.assertEqual(response.status_code, 201)

    def test_message_submission_over_limit_returns_429(self):
        for _ in range(5):
            self.assertEqual(self.submit_message().status_code, 201)

        response = self.submit_message()

        self.assertEqual(response.status_code, 429)

    def test_message_throttle_is_counted_per_ip(self):
        for _ in range(5):
            self.assertEqual(
                self.submit_message(remote_addr='192.0.2.10').status_code,
                201,
            )

        other_ip_response = self.submit_message(remote_addr='192.0.2.11')
        limited_ip_response = self.submit_message(remote_addr='192.0.2.10')

        self.assertEqual(other_ip_response.status_code, 201)
        self.assertEqual(limited_ip_response.status_code, 429)

    def test_jwt_login_over_limit_returns_429(self):
        get_user_model().objects.create_user(
            username='throttledlogin',
            password='correct-password',
        )
        login_payload = {
            'username': 'throttledlogin',
            'password': 'wrong-password',
        }

        for _ in range(5):
            response = self.client.post(
                '/api/auth/token/',
                login_payload,
                format='json',
            )
            self.assertEqual(response.status_code, 401)

        response = self.client.post(
            '/api/auth/token/',
            login_payload,
            format='json',
        )

        self.assertEqual(response.status_code, 429)

    def test_public_get_endpoint_is_not_throttled(self):
        for _ in range(6):
            self.submit_message()

        for _ in range(10):
            response = self.client.get('/api/berita/')
            self.assertEqual(response.status_code, 200)

    def test_admin_permission_still_rejects_non_staff_jwt(self):
        user = get_user_model().objects.create_user(
            username='nonstaffthrottle',
            password='test-password',
        )
        access_token = RefreshToken.for_user(user).access_token

        response = self.client.get(
            '/api/kelola/dashboard/',
            HTTP_AUTHORIZATION=f'Bearer {access_token}',
        )

        self.assertEqual(response.status_code, 403)


class SeedDataCommandTests(TestCase):
    seed_models = (
        Profil,
        Pengurus,
        ProgramLayanan,
        Berita,
        Agenda,
        TautanTerkait,
    )

    def test_seed_data_creates_dummy_records_for_each_content_model(self):
        call_command('seed_data', stdout=StringIO())

        for model in self.seed_models:
            with self.subTest(model=model.__name__):
                dummy_records = model.objects.filter(is_dummy=True)
                self.assertEqual(dummy_records.count(), 1)
                self.assertEqual(
                    dummy_records.first().status,
                    PublicationStatus.DRAFT,
                )

    def test_seed_data_is_idempotent(self):
        call_command('seed_data', stdout=StringIO())
        initial_counts = [
            model.objects.filter(is_dummy=True).count()
            for model in self.seed_models
        ]

        call_command('seed_data', stdout=StringIO())
        repeated_counts = [
            model.objects.filter(is_dummy=True).count()
            for model in self.seed_models
        ]

        self.assertEqual(repeated_counts, initial_counts)

    def test_seed_data_does_not_overwrite_existing_real_records(self):
        original_news = Berita.objects.create(
            judul='SIMULASI - Berita Contoh',
            isi='Konten asli yang harus tetap utuh.',
            status=PublicationStatus.PUBLISHED,
            published_at=django_timezone.now(),
            is_dummy=False,
        )

        call_command('seed_data', stdout=StringIO())

        original_news.refresh_from_db()
        self.assertEqual(original_news.isi, 'Konten asli yang harus tetap utuh.')
        self.assertFalse(original_news.is_dummy)
        self.assertEqual(
            Berita.objects.filter(
                judul='SIMULASI - Berita Contoh',
                is_dummy=True,
            ).count(),
            1,
        )

    def test_seed_data_skips_profile_when_real_profile_exists(self):
        profile = Profil.objects.create(
            nama='Profil asli',
            status=PublicationStatus.PUBLISHED,
            is_dummy=False,
        )

        call_command('seed_data', stdout=StringIO())

        profile.refresh_from_db()
        self.assertEqual(Profil.objects.count(), 1)
        self.assertEqual(profile.nama, 'Profil asli')
        self.assertFalse(profile.is_dummy)

    def test_seeded_dummy_content_is_hidden_from_public_apis(self):
        call_command('seed_data', stdout=StringIO())
        public_urls = (
            '/api/profil/',
            '/api/pengurus/',
            '/api/layanan/',
            '/api/berita/',
            '/api/agenda/',
            '/api/tautan/',
        )
        client = APIClient()

        for url in public_urls:
            with self.subTest(url=url):
                response = client.get(url)
                if url == '/api/profil/':
                    self.assertEqual(response.status_code, 404)
                    self.assertEqual(response.data['detail'], 'Profil belum tersedia.')
                    continue
                self.assertEqual(response.status_code, 200)
                items = response.data['results'] if url == '/api/berita/' else response.data
                self.assertEqual(items, [])


class JWTAuthenticationAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_anonymous_user_cannot_access_admin_endpoint(self):
        response = self.client.get('/api/kelola/dashboard/')

        self.assertEqual(response.status_code, 401)


class APIDocumentationTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_openapi_schema_documents_api_paths_and_query_parameters(self):
        response = self.client.get('/api/schema/?format=json')

        self.assertEqual(response.status_code, 200)
        schema = json.loads(response.content)
        paths = schema['paths']

        self.assertIn('/api/profil/', paths)
        self.assertIn('/api/layanan/', paths)
        self.assertIn('/api/layanan/{slug}/', paths)
        self.assertIn('/api/berita/{slug}/', paths)
        self.assertIn('/api/tautan/', paths)
        self.assertIn('/api/pesan/', paths)
        self.assertIn('/api/auth/token/', paths)
        self.assertIn('/api/auth/token/refresh/', paths)
        self.assertIn('/api/kelola/berita/', paths)
        self.assertIn('/api/kelola/pesan/', paths)

        news_parameters = {
            parameter['name']
            for parameter in paths['/api/berita/']['get']['parameters']
        }
        agenda_parameters = {
            parameter['name']
            for parameter in paths['/api/agenda/']['get']['parameters']
        }
        self.assertTrue({'page', 'search'}.issubset(news_parameters))
        self.assertIn('waktu', agenda_parameters)
        self.assertIn('is_staff=True', paths['/api/kelola/berita/']['get']['description'])

    def test_swagger_documentation_page_is_accessible(self):
        response = self.client.get('/api/docs/')

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response['Content-Type'].startswith('text/html'))
        self.assertIn(b'SwaggerUIBundle', response.content)
        self.assertIn(b'/api/schema/', response.content)


class JWTStaffPermissionTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_staff_bearer_token_can_access_admin_endpoint(self):
        admin_user = get_user_model().objects.create_superuser(
            username='jwtstaff',
            email='jwtstaff@example.com',
            password='test-password',
        )
        token_response = self.client.post(
            '/api/auth/token/',
            {'username': admin_user.username, 'password': 'test-password'},
            format='json',
        )
        self.client.credentials(
            HTTP_AUTHORIZATION=f'Bearer {token_response.data["access"]}',
        )

        response = self.client.get('/api/kelola/berita/')

        self.assertEqual(response.status_code, 200)

    def test_non_staff_user_cannot_obtain_admin_token(self):
        user = get_user_model().objects.create_user(
            username='jwtuser',
            password='test-password',
        )

        response = self.client.post(
            '/api/auth/token/',
            {'username': user.username, 'password': 'test-password'},
            format='json',
        )

        self.assertEqual(response.status_code, 401)
