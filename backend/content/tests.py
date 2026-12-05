from datetime import datetime, timezone

from django.contrib import admin
from django.core.exceptions import ValidationError
from django.test import TestCase

from .models import (
    Agenda,
    Berita,
    Pengurus,
    PesanMasuk,
    Profil,
    ProgramLayanan,
    PublicationStatus,
    TautanTerkait,
)


class ContentModelValidationTests(TestCase):
    def test_only_one_profile_can_be_published(self):
        Profil.objects.create(nama='Profil pertama', status=PublicationStatus.PUBLISHED)
        duplicate = Profil(nama='Profil kedua', status=PublicationStatus.PUBLISHED)

        with self.assertRaises(ValidationError):
            duplicate.full_clean()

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
            ProgramLayanan,
            Berita,
            Agenda,
            PesanMasuk,
            TautanTerkait,
        ):
            with self.subTest(model=model.__name__):
                self.assertIn(model, admin.site._registry)
