import { Component, HostListener, Output, EventEmitter, inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

export interface SearchPayload {
  search?: string;
  city?: string;
  type?: string;
  listingType?: string;
  minPrice?: number;
  maxPrice?: number;
}

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss'],
})
export class SearchBarComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private translateService = inject(TranslateService);

  @Output() explore = new EventEmitter<SearchPayload>();

  get currentLang(): string {
    return this.translateService.currentLang || 'ar';
  }

  activeTab: string = 'All Types';
  openDropdown: 'propertyType' | 'location' | 'listingType' | 'budget' | null = null;
  searchForm: FormGroup;

  tabs = [
    { value: 'All Types', nameAr: 'الكل', nameEn: 'All' },
    { value: 'Villa', nameAr: 'فلل', nameEn: 'Villas' },
    { value: 'Apartment', nameAr: 'شقق', nameEn: 'Apartments' },
    { value: 'Studio', nameAr: 'ستوديو / طلاب', nameEn: 'Studio' },
  ];

  propertyTypes = [
    { value: 'All Types', nameAr: 'جميع الأنواع', nameEn: 'All Types' },
    { value: 'Apartment', nameAr: 'شقة', nameEn: 'Apartment' },
    { value: 'Villa', nameAr: 'فيلا', nameEn: 'Villa' },
    { value: 'Studio', nameAr: 'ستوديو / سكن طلاب', nameEn: 'Studio' },
    { value: 'Commercial', nameAr: 'تجاري / إداري', nameEn: 'Commercial' },
    { value: 'Land', nameAr: 'أرض', nameEn: 'Land' },
  ];

  locations = [
    { value: '', nameAr: 'جميع المحافظات', nameEn: 'All Governorates' },
    { value: 'Cairo', nameAr: 'القاهرة', nameEn: 'Cairo' },
    { value: 'Giza', nameAr: 'الجيزة', nameEn: 'Giza' },
    { value: 'Alexandria', nameAr: 'الإسكندرية', nameEn: 'Alexandria' },
    { value: 'Qalyubia', nameAr: 'القليوبية', nameEn: 'Qalyubia' },
    { value: 'Dakahlia', nameAr: 'الدقهلية', nameEn: 'Dakahlia' },
    { value: 'Gharbia', nameAr: 'الغربية', nameEn: 'Gharbia' },
    { value: 'Sharqia', nameAr: 'الشرقية', nameEn: 'Sharqia' },
    { value: 'Monufia', nameAr: 'المنوفية', nameEn: 'Monufia' },
    { value: 'Beheira', nameAr: 'البحيرة', nameEn: 'Beheira' },
    { value: 'Kafr El Sheikh', nameAr: 'كفر الشيخ', nameEn: 'Kafr El Sheikh' },
    { value: 'Damietta', nameAr: 'دمياط', nameEn: 'Damietta' },
    { value: 'Port Said', nameAr: 'بورسعيد', nameEn: 'Port Said' },
    { value: 'Ismailia', nameAr: 'الإسماعيلية', nameEn: 'Ismailia' },
    { value: 'Suez', nameAr: 'السويس', nameEn: 'Suez' },
    { value: 'North Sinai', nameAr: 'شمال سيناء', nameEn: 'North Sinai' },
    { value: 'South Sinai', nameAr: 'جنوب سيناء', nameEn: 'South Sinai' },
    { value: 'Fayoum', nameAr: 'الفيوم', nameEn: 'Fayoum' },
    { value: 'Beni Suef', nameAr: 'بني سويف', nameEn: 'Beni Suef' },
    { value: 'Minya', nameAr: 'المنيا', nameEn: 'Minya' },
    { value: 'Assiut', nameAr: 'أسيوط', nameEn: 'Assiut' },
    { value: 'Sohag', nameAr: 'سوهاج', nameEn: 'Sohag' },
    { value: 'Qena', nameAr: 'قنا', nameEn: 'Qena' },
    { value: 'Luxor', nameAr: 'الأقصر', nameEn: 'Luxor' },
    { value: 'Aswan', nameAr: 'أسوان', nameEn: 'Aswan' },
    { value: 'Red Sea', nameAr: 'البحر الأحمر', nameEn: 'Red Sea' },
    { value: 'Matrouh', nameAr: 'مطروح', nameEn: 'Matrouh' },
    { value: 'New Valley', nameAr: 'الوادي الجديد', nameEn: 'New Valley' },
  ];

  listingTypes = [
    { value: 'All', nameAr: 'الكل', nameEn: 'All' },
    { value: 'For Sale', nameAr: 'للبيع', nameEn: 'For Sale' },
    { value: 'For Rent', nameAr: 'للإيجار', nameEn: 'For Rent' },
  ];

  saleBudgets = [
    { value: 'Any Budget', nameAr: 'أي سعر', nameEn: 'Any Price' },
    { value: 'Up to 500K EGP', nameAr: 'حتى 500 ألف ج.م', nameEn: 'Up to 500K EGP' },
    { value: '500K – 1.5M EGP', nameAr: '500 ألف – 1.5 مليون ج.م', nameEn: '500K – 1.5M EGP' },
    { value: '1.5M – 3M EGP', nameAr: '1.5 مليون – 3 مليون ج.م', nameEn: '1.5M – 3M EGP' },
    { value: '3M – 5M EGP', nameAr: '3 مليون – 5 مليون ج.م', nameEn: '3M – 5M EGP' },
    { value: '5M+ EGP', nameAr: 'أكثر من 5 مليون ج.م', nameEn: '5M+ EGP' },
  ];

  rentBudgets = [
    { value: 'Any Budget', nameAr: 'أي سعر إيجار', nameEn: 'Any Rent' },
    { value: 'Up to 5K EGP', nameAr: 'حتى 5,000 ج.م/شهر', nameEn: 'Up to 5K EGP/mo' },
    { value: '5K – 10K EGP', nameAr: '5,000 – 10,000 ج.م/شهر', nameEn: '5K – 10K EGP/mo' },
    { value: '10K – 20K EGP', nameAr: '10,000 – 20,000 ج.م/شهر', nameEn: '10K – 20K EGP/mo' },
    { value: '20K – 40K EGP', nameAr: '20,000 – 40,000 ج.م/شهر', nameEn: '20K – 40K EGP/mo' },
    { value: '40K+ EGP', nameAr: 'أكثر من 40,000 ج.م/شهر', nameEn: '40K+ EGP/mo' },
  ];

  get budgets() {
    return this.searchForm?.value?.listingType === 'For Rent'
      ? this.rentBudgets
      : this.saleBudgets;
  }

  constructor() {
    this.searchForm = this.fb.group({
      searchQuery: [''],
      propertyType: ['All Types'],
      location: [''],
      listingType: ['All'],
      budget: ['Any Budget'],
    });
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.openDropdown = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.openDropdown = null;
  }

  selectTab(value: string): void {
    this.activeTab = value;
    this.searchForm.patchValue({ propertyType: value });
    this.openDropdown = null;
  }

  toggleDropdown(name: 'propertyType' | 'location' | 'listingType' | 'budget', event: Event): void {
    event.stopPropagation();
    this.openDropdown = this.openDropdown === name ? null : name;
  }

  selectOption(field: string, value: string, event: Event): void {
    event.stopPropagation();
    this.searchForm.patchValue({ [field]: value });
    if (field === 'propertyType') {
      this.activeTab = this.tabs.some((t) => t.value === value) ? value : 'All Types';
    }
    if (field === 'listingType') {
      this.searchForm.patchValue({ budget: 'Any Budget' });
    }
    this.openDropdown = null;
  }

  getSelectedDisplay(field: 'propertyType' | 'location' | 'listingType' | 'budget'): string {
    const val = this.searchForm.value[field];
    const isAr = this.currentLang === 'ar';
    const listMap = {
      propertyType: this.propertyTypes,
      location: this.locations,
      listingType: this.listingTypes,
      budget: this.budgets,
    };
    const found = listMap[field].find((i) => i.value === val);
    return found ? (isAr ? found.nameAr : found.nameEn) : '';
  }

  onExplore(): void {
    const { searchQuery, location, propertyType, listingType, budget } = this.searchForm.value;
    const payload: SearchPayload = {
      search: (searchQuery || '').trim() || undefined,
      city: location || undefined,
      type: propertyType === 'All Types' ? undefined : propertyType.toLowerCase(),
      listingType:
        listingType === 'For Sale'
          ? 'for-sale'
          : listingType === 'For Rent'
          ? 'for-rent'
          : undefined,
      ...this.budgetToRange(budget),
    };

    const queryParams = Object.fromEntries(
      Object.entries(payload).filter(([_, v]) => v != null && v !== '')
    );

    this.openDropdown = null;
    this.router.navigate(['/properties'], { queryParams });
  }

  private budgetToRange(budget: string): { minPrice?: number; maxPrice?: number } {
    switch (budget) {
      case 'Up to 5K EGP':
        return { maxPrice: 5000 };
      case '5K – 10K EGP':
        return { minPrice: 5000, maxPrice: 10000 };
      case '10K – 20K EGP':
        return { minPrice: 10000, maxPrice: 20000 };
      case '20K – 40K EGP':
        return { minPrice: 20000, maxPrice: 40000 };
      case '40K+ EGP':
        return { minPrice: 40000 };
      case 'Up to 500K EGP':
        return { maxPrice: 500000 };
      case '500K – 1.5M EGP':
        return { minPrice: 500000, maxPrice: 1500000 };
      case '1.5M – 3M EGP':
        return { minPrice: 1500000, maxPrice: 3000000 };
      case '3M – 5M EGP':
        return { minPrice: 3000000, maxPrice: 5000000 };
      case '5M+ EGP':
        return { minPrice: 5000000 };
      default:
        return {};
    }
  }
}
