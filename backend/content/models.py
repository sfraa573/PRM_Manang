from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from django.utils.text import slugify
from django_ckeditor_5.fields import CKEditor5Field


def _unique_slug(instance, source):
    base_slug = slugify(source) or instance._meta.model_name
    slug = base_slug
    suffix = 2
    queryset = type(instance)._default_manager.using(instance._state.db)

    while True:
        matches = queryset.filter(slug=slug)
        if instance.pk:
            matches = matches.exclude(pk=instance.pk)
        if not matches.exists():
            return slug
        slug = f'{base_slug}-{suffix}'
        suffix += 1


class PublicationStatus(models.TextChoices):
    DRAFT = 'draft', 'Draft'
    PUBLISHED = 'published', 'Dipublikasikan'


class TimestampedModel(models.Model):
    is_dummy = models.BooleanField(
        'data sementara',
        default=False,
        help_text='Tandai data contoh atau sementara agar mudah dibedakan.',
    )
    created_at = models.DateTimeField('dibuat pada', auto_now_add=True)
    updated_at = models.DateTimeField('diperbarui pada', auto_now=True)

    class Meta:
        abstract = True


class PublishableModel(TimestampedModel):
    status = models.CharField(
        'status publikasi',
        max_length=12,
        choices=PublicationStatus.choices,
        default=PublicationStatus.DRAFT,
    )

    class Meta:
        abstract = True


class BeritaQuerySet(models.QuerySet):
    def published(self):
        return self.filter(
            status=PublicationStatus.PUBLISHED,
            is_dummy=False,
            published_at__lte=timezone.now(),
        )


class Profil(PublishableModel):
    nama = models.CharField('nama organisasi', max_length=150)
    nama_singkat = models.CharField('nama singkat', max_length=80, blank=True)
    jenis = models.CharField(
        'jenis organisasi',
        max_length=3,
        choices=[
            ('prm', 'Pimpinan Ranting Muhammadiyah'),
            ('aum', 'Amal Usaha Muhammadiyah'),
        ],
        blank=True,
    )
    organisasi_induk = models.CharField('organisasi induk', max_length=180, blank=True)
    tagline = models.CharField('tagline', max_length=200, blank=True)
    tentang = models.TextField('tentang', blank=True)
    sejarah = models.TextField('sejarah', blank=True)
    visi = models.TextField('visi', blank=True)
    misi = models.TextField('misi', blank=True)
    alamat = models.TextField('alamat', blank=True)
    email = models.EmailField('email', blank=True)
    telepon = models.CharField('nomor telepon', max_length=30, blank=True)
    logo_url = models.URLField('URL logo', blank=True)
    jam_layanan = models.CharField('jam layanan', max_length=200, blank=True)
    hero_image = models.ImageField('gambar hero', upload_to='profil/hero/', blank=True)
    statistik_1_label = models.CharField('label metrik 1', max_length=80, blank=True)
    statistik_1_nilai = models.CharField('nilai metrik 1', max_length=50, blank=True)
    statistik_2_label = models.CharField('label metrik 2', max_length=80, blank=True)
    statistik_2_nilai = models.CharField('nilai metrik 2', max_length=50, blank=True)
    statistik_3_label = models.CharField('label metrik 3', max_length=80, blank=True)
    statistik_3_nilai = models.CharField('nilai metrik 3', max_length=50, blank=True)

    class Meta:
        verbose_name = 'profil'
        verbose_name_plural = 'profil'
        ordering = ['nama']
        constraints = [
            # id * 0 is identical for every row, so the unique index permits one record.
            models.UniqueConstraint(
                models.F('id') * 0,
                name='content_single_profil',
            ),
        ]

    def clean(self):
        super().clean()
        if type(self)._default_manager.exclude(pk=self.pk).exists():
            raise ValidationError({'nama': 'Hanya boleh ada satu record Profil.'})

    def __str__(self):
        return self.nama


class Pengurus(PublishableModel):
    nama = models.CharField('nama', max_length=150)
    jabatan = models.CharField('jabatan', max_length=100)
    periode = models.CharField('periode kepengurusan', max_length=50)
    biografi = models.TextField('biografi', blank=True)
    foto_url = models.URLField('URL foto', blank=True)
    foto = models.ImageField('foto', upload_to='pengurus/foto/', blank=True)
    urutan = models.PositiveIntegerField('urutan tampilan', default=0)

    class Meta:
        verbose_name = 'pengurus'
        verbose_name_plural = 'pengurus'
        ordering = ['urutan', 'nama']

    def __str__(self):
        return f'{self.nama} - {self.jabatan}'


class MajelisBidang(PublishableModel):
    nama = models.CharField('nama', max_length=150)
    deskripsi = models.TextField('deskripsi', blank=True)
    ketua = models.CharField('ketua', max_length=150, blank=True)
    sekretaris = models.CharField('sekretaris', max_length=150, blank=True)
    anggota_1 = models.CharField('anggota 1', max_length=150, blank=True)
    anggota_2 = models.CharField('anggota 2', max_length=150, blank=True)
    anggota_3 = models.CharField('anggota 3', max_length=150, blank=True)
    urutan = models.PositiveIntegerField('urutan tampilan', default=0)

    class Meta:
        verbose_name = 'majelis dan bidang'
        verbose_name_plural = 'majelis dan bidang'
        ordering = ['urutan', 'id']

    def __str__(self):
        return self.nama


class ProgramLayanan(PublishableModel):
    nama = models.CharField('nama program/layanan', max_length=180)
    slug = models.SlugField('slug', max_length=255, unique=True, blank=True)
    ringkasan = models.CharField('ringkasan', max_length=300, blank=True)
    deskripsi = models.TextField('deskripsi')
    sasaran = models.CharField('sasaran', max_length=200, blank=True)
    jadwal = models.CharField('jadwal', max_length=200, blank=True)
    gambar_url = models.URLField('URL gambar', blank=True)
    gambar = models.ImageField('gambar', upload_to='program_layanan/', blank=True)
    penanggung_jawab = models.ForeignKey(
        Pengurus,
        verbose_name='penanggung jawab',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='program_layanan',
    )
    urutan = models.PositiveIntegerField('urutan tampilan', default=0)

    class Meta:
        verbose_name = 'program/layanan'
        verbose_name_plural = 'program/layanan'
        ordering = ['urutan', 'nama']

    def __str__(self):
        return self.nama

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = _unique_slug(self, self.nama)
        super().save(*args, **kwargs)


class Berita(PublishableModel):
    objects = BeritaQuerySet.as_manager()

    judul = models.CharField('judul', max_length=200)
    slug = models.SlugField('slug', max_length=255, unique=True, blank=True)
    ringkasan = models.CharField('ringkasan', max_length=300, blank=True)
    isi = CKEditor5Field('isi berita', config_name='default')
    gambar_url = models.URLField('URL gambar sampul', blank=True)
    gambar = models.ImageField('gambar sampul', upload_to='berita/', blank=True)
    penulis = models.ForeignKey(
        Pengurus,
        verbose_name='penulis',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='berita',
    )
    published_at = models.DateTimeField(
        'waktu publikasi',
        null=True,
        blank=True,
        help_text='Isi ketika berita dipublikasikan.',
    )

    class Meta:
        verbose_name = 'berita'
        verbose_name_plural = 'berita'
        ordering = ['-published_at', '-created_at']
        constraints = [
            models.CheckConstraint(
                condition=(
                    ~models.Q(status=PublicationStatus.PUBLISHED)
                    | models.Q(published_at__isnull=False)
                ),
                name='content_published_berita_has_date',
            ),
        ]

    def __str__(self):
        return self.judul

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = _unique_slug(self, self.judul)
        super().save(*args, **kwargs)

    def clean(self):
        super().clean()
        if self.status == PublicationStatus.PUBLISHED and self.published_at is None:
            raise ValidationError({
                'published_at': 'Berita yang dipublikasikan wajib memiliki waktu publikasi.',
            })


class Agenda(PublishableModel):
    nama = models.CharField('nama kegiatan', max_length=200)
    deskripsi = models.TextField('deskripsi', blank=True)
    mulai_pada = models.DateTimeField('waktu mulai')
    selesai_pada = models.DateTimeField('waktu selesai', null=True, blank=True)
    lokasi = models.CharField('lokasi', max_length=200, blank=True)
    pendaftaran_url = models.URLField('URL pendaftaran', blank=True)
    program = models.ForeignKey(
        ProgramLayanan,
        verbose_name='program terkait',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='agenda',
    )

    class Meta:
        verbose_name = 'agenda'
        verbose_name_plural = 'agenda'
        ordering = ['mulai_pada']
        constraints = [
            models.CheckConstraint(
                condition=(
                    models.Q(selesai_pada__isnull=True)
                    | models.Q(selesai_pada__gte=models.F('mulai_pada'))
                ),
                name='content_agenda_end_after_start',
            ),
        ]

    def __str__(self):
        return self.nama

    def clean(self):
        super().clean()
        if (
            self.selesai_pada is not None
            and self.mulai_pada is not None
            and self.selesai_pada < self.mulai_pada
        ):
            raise ValidationError({
                'selesai_pada': 'Waktu selesai tidak boleh lebih awal dari waktu mulai.',
            })


class PesanMasuk(TimestampedModel):
    nama_pengirim = models.CharField('nama pengirim', max_length=150)
    email = models.EmailField('email', blank=True)
    telepon = models.CharField('nomor telepon', max_length=30, blank=True)
    subjek = models.CharField('subjek', max_length=200)
    isi = models.TextField('isi pesan')
    sudah_dibaca = models.BooleanField('sudah dibaca', default=False)

    class Meta:
        verbose_name = 'pesan masuk'
        verbose_name_plural = 'pesan masuk'
        ordering = ['-created_at']

    def __str__(self):
        return self.subjek


class TautanTerkait(PublishableModel):
    nama = models.CharField('nama tautan', max_length=150)
    url = models.URLField('URL')
    deskripsi = models.CharField('deskripsi', max_length=300, blank=True)
    urutan = models.PositiveIntegerField('urutan tampilan', default=0)

    class Meta:
        verbose_name = 'tautan terkait'
        verbose_name_plural = 'tautan terkait'
        ordering = ['urutan', 'nama']

    def __str__(self):
        return self.nama
