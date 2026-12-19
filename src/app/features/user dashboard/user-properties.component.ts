import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { UserDashboardService, OwnerAgentDashboard } from './user-dashboard.service';
import { NotificationService } from '../../shared/services/notification.service';

@Component({
  selector: 'app-user-properties',
  templateUrl: './user-properties.component.html',
  styleUrls: ['./user-properties.component.scss']
})
export class UserPropertiesComponent implements OnInit, OnDestroy {
  properties: any[] = [];
  isLoading = false;
  isSubmitting = false;
  currentView: 'table' | 'form' | 'success' = 'table';
  lastCreatedProperty: any = null;

  // ── Multi-Image Upload State ──
  selectedFiles: File[] = [];
  imagePreviews: string[] = [];
  isDragging = false;

  form!: FormGroup;

  private destroy$ = new Subject<void>();
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  constructor(
    private userService: UserDashboardService,
    private fb: FormBuilder,
    private notif: NotificationService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.load();
    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        if (params['view'] === 'form' || params['action'] === 'add') {
          this.currentView = 'form';
        }
      });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }



  buildForm(): void {
    this.form = this.fb.group({
      title: this.fb.group({
        en: ['', [Validators.minLength(10), Validators.maxLength(100)]],
        ar: ['', [Validators.minLength(10), Validators.maxLength(100)]]
      }),
      description: this.fb.group({
        en: ['', [Validators.minLength(20)]],
        ar: ['', [Validators.minLength(20)]]
      }),
      price:       [null, [Validators.required, Validators.min(1)]],
      area:        [null],
      rooms:       [null],
      bedrooms:    [null],
      bathrooms:   [null],
      city: this.fb.group({
        en: [''],
        ar: ['']
      }),
      district: this.fb.group({
        en: [''],
        ar: ['']
      }),
      address:     [''],
      type:        ['apartment', Validators.required],
      listingType: ['sale', Validators.required],
      currency:    ['EGP'],
    });
  }

  load(): void {
    this.isLoading = true;
    this.userService.getMyProperties()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => { this.properties = data; this.isLoading = false; },
        error: () => { this.isLoading = false; },
      });
  }



  // ── Multi-image selection ──
  onFilesChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    this.handleFiles(Array.from(input.files));
    input.value = ''; // Reset
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    if (!event.dataTransfer || event.dataTransfer.files.length === 0) return;
    this.handleFiles(Array.from(event.dataTransfer.files));
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  private handleFiles(files: File[]): void {
    const totalAfter = this.selectedFiles.length + files.length;

    if (totalAfter > 10) {
      this.notif.show(this.translate.instant('DASHBOARD.FORM.NOTIF.MAX_IMAGES_ERROR'), 'error');
      return;
    }

    files.forEach(file => {
      if (!file.type.startsWith('image/')) {
        this.notif.show(this.translate.instant('DASHBOARD.FORM.NOTIF.INVALID_IMAGE_ERROR', { fileName: file.name }), 'error');
        return;
      }
      this.selectedFiles.push(file);

      // Generate preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreviews.push(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    });
  }

  removeImage(index: number): void {
    this.selectedFiles.splice(index, 1);
    this.imagePreviews.splice(index, 1);
  }

  resetForm(): void {
    this.form.reset({ type: 'apartment', listingType: 'sale', currency: 'EGP' });
    this.selectedFiles = [];
    this.imagePreviews = [];
    this.currentView = 'table';
  }

  onPromote(type: string, paymentMethod: string): void {
    if (!this.lastCreatedProperty) return;
    
    this.userService.initiatePromotion(this.lastCreatedProperty._id, type, paymentMethod)
      .subscribe({
        next: (res: any) => {
          if (res.data?.paymentUrl) {
            window.location.href = res.data.paymentUrl;
          }
        },
        error: (err: any) => this.notif.show(this.translate.instant('DASHBOARD.FORM.NOTIF.PROMOTION_FAILED'), 'error')
      });
  }

  deleteProperty(propertyId: string): void {
    if (!propertyId) return;
    this.userService.deleteProperty(propertyId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.properties = this.properties.filter(p => p._id !== propertyId);
          this.notif.show(this.translate.instant('DASHBOARD.FORM.NOTIF.DELETE_SUCCESS') || 'Property deleted', 'success');
        },
        error: () => {
          this.notif.show('Failed to delete property', 'error');
        }
      });
  }

  onStatusChange(property: any, event: Event): void {
    const newStatus = (event.target as HTMLSelectElement)?.value as 'available' | 'reserved' | 'sold';
    if (!property?._id || !newStatus) return;
    this.userService.updatePropertyStatus(property._id, newStatus)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          property.status = newStatus;
          this.notif.show(
            this.translate.currentLang === 'ar' ? 'تم تحديث حالة العقار' : 'Property status updated',
            'success'
          );
        },
        error: () => this.notif.show('Failed to update status', 'error')
      });
  }

  confirmAvailability(property: any): void {
    if (!property?._id) return;
    this.userService.confirmPropertyAvailability(property._id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          property.lastConfirmedAt = res?.lastConfirmedAt || new Date().toISOString();
          this.notif.show(
            this.translate.currentLang === 'ar'
              ? 'تم تأكيد توفر العقار لمدة 14 يوماً'
              : 'Availability confirmed for 14 days',
            'success'
          );
        },
        error: () => this.notif.show('Failed to confirm availability', 'error')
      });
  }

  submitProperty(): void {
    if (this.isSubmitting) return; // Guard: prevent programmatic double-submit bypassing button disabled state
    const v = this.form.value;
    const hasTitle = (v.title?.ar?.trim()?.length >= 10) || (v.title?.en?.trim()?.length >= 10);
    const hasDesc  = (v.description?.ar?.trim()?.length >= 20) || (v.description?.en?.trim()?.length >= 20);
    const hasCity  = Boolean(v.city?.ar?.trim() || v.city?.en?.trim());
    const hasDist  = Boolean(v.district?.ar?.trim() || v.district?.en?.trim());

    if (this.form.invalid || !hasTitle || !hasDesc || !hasCity || !hasDist) {
      this.form.markAllAsTouched();
      this.notif.show(this.translate.instant('DASHBOARD.FORM.NOTIF.REQUIRED_FIELDS_ERROR'), 'error');
      return;
    }

    this.isSubmitting = true;
    const fd = new FormData();

    const titleAr = v.title?.ar?.trim() || v.title?.en?.trim();
    const titleEn = v.title?.en?.trim() || v.title?.ar?.trim();
    const descAr  = v.description?.ar?.trim() || v.description?.en?.trim();
    const descEn  = v.description?.en?.trim() || v.description?.ar?.trim();
    const cityAr  = v.city?.ar?.trim() || v.city?.en?.trim();
    const cityEn  = v.city?.en?.trim() || v.city?.ar?.trim();
    const distAr  = v.district?.ar?.trim() || v.district?.en?.trim();
    const distEn  = v.district?.en?.trim() || v.district?.ar?.trim();

    // ── Required fields (bilingual auto-fallback) ──
    fd.append('title[en]', titleEn);
    fd.append('title[ar]', titleAr);
    fd.append('description[en]', descEn);
    fd.append('description[ar]', descAr);
    fd.append('price', String(v.price));
    fd.append('type', v.type);
    fd.append('listingType', v.listingType);
    fd.append('currency', 'EGP');

    // ── Location (nested object → bracket notation) ──
    fd.append('location[city][en]', cityEn);
    fd.append('location[city][ar]', cityAr);
    fd.append('location[district][en]', distEn);
    fd.append('location[district][ar]', distAr);
    if (v.address) fd.append('location[street]', v.address);

    // ── Optional numeric fields ──
    if (v.area != null && v.area !== '')     fd.append('area', String(v.area));
    if (v.rooms != null && v.rooms !== '')   fd.append('rooms', String(v.rooms));
    if (v.bedrooms != null && v.bedrooms !== '') fd.append('bedrooms', String(v.bedrooms));
    if (v.bathrooms != null && v.bathrooms !== '') fd.append('bathrooms', String(v.bathrooms));

    // ── Images (multiple) ──
    this.selectedFiles.forEach(file => fd.append('images', file));

    this.userService.createProperty(fd)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.notif.show(this.translate.instant('DASHBOARD.FORM.NOTIF.SUBMIT_SUCCESS'), 'success');
          this.lastCreatedProperty = res?.property || res;
          this.isSubmitting = false;
          this.currentView = 'success';
          this.load();
        },
        error: (err) => {
          this.isSubmitting = false;
          console.error('❌ Property Submission Error:', err);

          // If the interceptor already handled the error (e.g. subscription 403),
          // don't show a second generic toast — the user has already been notified
          // and navigated to the appropriate page.
          if ((err as any).handled) return;

          const errArr = err?.error?.errors;
          const msg = (Array.isArray(errArr) && errArr.length > 0 ? errArr[0] : null)
                   || err?.error?.message
                   || err?.message
                   || 'Failed to submit property. Check console for details.';

          this.notif.show(msg, 'error');
        },
      });
  }

  getApproval(p: any): string {
    return p.approvalStatus || 'pending';
  }
}
