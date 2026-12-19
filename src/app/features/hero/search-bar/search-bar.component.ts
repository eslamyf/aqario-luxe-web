import { Component, HostListener, inject } from '@angular/core';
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

  get currentLang(): string {
    return this.translateService.currentLang || 'ar';
  }

  activeChip: string | null = null;
  openDropdown: 'propertyType' | 'location' | 'listingType' | 'budget' | null = null;

  @HostListener('document:click')
  onDocumentClick(): void {
    this.openDropdown = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.openDropdown = null;
  }

  chips = [
    { value: 'Villas', labelKey: 'REAL_ESTATE.VILLAS_CHIP' },
    { value: 'Apartments', labelKey: 'REAL_ESTATE.APARTMENTS_CHIP' },
    { value: 'Studios', labelKey: 'REAL_ESTATE.STUDIOS_CHIP' },
    { value: 'Commercial', labelKey: 'REAL_ESTATE.ESTATES_CHIP' }
  ];

  searchForm: FormGroup;

  propertyTypes = [
    { value: 'All Types', nameAr: 'جميع الأنواع', nameEn: 'All Types' },
    { value: 'Apartment', nameAr: 'شقة', nameEn: 'Apartment' },
    { value: 'Villa', nameAr: 'فيلا', nameEn: 'Villa' },
    { value: 'Studio', nameAr: 'ستوديو / سكن طلاب', nameEn: 'Studio' },
    { value: 'Commercial', nameAr: 'تجاري / إداري', nameEn: 'Commercial' },
    { value: 'Land', nameAr: 'أرض', nameEn: 'Land' }
  ];

  locations = [
    { value: '', nameAr: 'جميع محافظات مصر', nameEn: 'All Egypt' },
    { value: 'Mansoura', nameAr: 'المنصورة والمنصورة الجديدة', nameEn: 'Mansoura & New Mansoura' },
    { value: 'Tanta', nameAr: 'طنطا (الغربية)', nameEn: 'Tanta (Gharbia)' },
    { value: 'Assiut', nameAr: 'أسيوط وأسيوط الجديدة', nameEn: 'Assiut & New Assiut' },
    { value: 'Minya', nameAr: 'المنيا والمنيا الجديدة', nameEn: 'Minya & New Minya' },
    { value: 'Alexandria', nameAr: 'الإسكندرية', nameEn: 'Alexandria' },
    { value: 'Cairo', nameAr: 'القاهرة', nameEn: 'Cairo' },
    { value: 'Giza', nameAr: 'الجيزة وأكتوبر وزايد', nameEn: 'Giza, 6th Oct & Zayed' },
    { value: 'Zagazig', nameAr: 'الزقازيق والعاشر', nameEn: 'Zagazig & 10th of Ramadan' },
    { value: 'Damietta', nameAr: 'دمياط ودمياط الجديدة', nameEn: 'Damietta & New Damietta' },
    { value: 'Sohag', nameAr: 'سوهاج وسوهاج الجديدة', nameEn: 'Sohag & New Sohag' },
    { value: 'Qena', nameAr: 'قنا وقنا الجديدة', nameEn: 'Qena & New Qena' },
    { value: 'Luxor', nameAr: 'الأقصر', nameEn: 'Luxor' },
    { value: 'Hurghada', nameAr: 'الغردقة والبحر الأحمر', nameEn: 'Hurghada & Red Sea' },
    { value: 'Port Said', nameAr: 'بورسعيد والإسماعيلية', nameEn: 'Port Said & Ismailia' }
  ];

  listingTypes = [
    { value: 'For Sale', nameAr: 'للبيع', nameEn: 'For Sale' },
    { value: 'For Rent', nameAr: 'للإيجار', nameEn: 'For Rent' }
  ];

  saleBudgets = [
    { value: 'Any Budget', nameAr: 'أي سعر', nameEn: 'Any Price' },
    { value: 'Up to 500K EGP', nameAr: 'حتى 500 ألف ج.م', nameEn: 'Up to 500K EGP' },
    { value: '500K – 1.5M EGP', nameAr: '500 ألف – 1.5 مليون ج.م', nameEn: '500K – 1.5M EGP' },
    { value: '1.5M – 3M EGP', nameAr: '1.5 مليون – 3 مليون ج.م', nameEn: '1.5M – 3M EGP' },
    { value: '3M – 5M EGP', nameAr: '3 مليون – 5 مليون ج.م', nameEn: '3M – 5M EGP' },
    { value: '5M+ EGP', nameAr: 'أكثر من 5 مليون ج.م', nameEn: '5M+ EGP' }
  ];

  rentBudgets = [
    { value: 'Any Budget', nameAr: 'أي سعر إيجار', nameEn: 'Any Rent Price' },
    { value: 'Up to 5K EGP', nameAr: 'حتى 5,000 ج.م / شهرياً', nameEn: 'Up to 5,000 EGP/mo' },
    { value: '5K – 10K EGP', nameAr: '5,000 – 10,000 ج.م / شهرياً', nameEn: '5,000 – 10,000 EGP/mo' },
    { value: '10K – 20K EGP', nameAr: '10,000 – 20,000 ج.م / شهرياً', nameEn: '10,000 – 20,000 EGP/mo' },
    { value: '20K – 40K EGP', nameAr: '20,000 – 40,000 ج.م / شهرياً', nameEn: '20,000 – 40,000 EGP/mo' },
    { value: '40K+ EGP', nameAr: 'أكثر من 40,000 ج.م / شهرياً', nameEn: '40,000+ EGP/mo' }
  ];

  get budgets() {
    return this.searchForm?.value?.listingType === 'For Rent'
      ? this.rentBudgets
      : this.saleBudgets;
  }

  constructor() {
    this.searchForm = this.fb.group({
      searchQuery: [''],
      location: [''],
      propertyType: ['All Types'],
      listingType: ['For Sale'],
      budget: ['Any Budget'],
    });
  }

  toggleDropdown(dropdownName: 'propertyType' | 'location' | 'listingType' | 'budget', event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.openDropdown = this.openDropdown === dropdownName ? null : dropdownName;
  }

  selectOption(field: string, value: any, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.searchForm.patchValue({ [field]: value });
    this.openDropdown = null;

    if (field === 'listingType') {
      // Reset budget when switching between For Sale and For Rent so ranges match
      this.searchForm.patchValue({ budget: 'Any Budget' });
    }

    if (field === 'propertyType') {
      // Sync chip state
      const reverseMap: Record<string, string> = {
        Villa: 'Villas',
        Apartment: 'Apartments',
        Studio: 'Studios',
        Commercial: 'Commercial',
      };
      this.activeChip = reverseMap[value] || null;
    }
  }

  closeDropdowns(): void {
    this.openDropdown = null;
  }

  getSelectedDisplay(field: 'propertyType' | 'location' | 'listingType' | 'budget'): string {
    const val = this.searchForm.value[field];
    const isAr = this.currentLang === 'ar';
    switch (field) {
      case 'propertyType': {
        const item = this.propertyTypes.find(t => t.value === val);
        return item ? (isAr ? item.nameAr : item.nameEn) : (isAr ? 'جميع الأنواع' : 'All Types');
      }
      case 'location': {
        const item = this.locations.find(l => l.value === val);
        return item ? (isAr ? item.nameAr : item.nameEn) : (isAr ? 'جميع المناطق' : 'All Locations');
      }
      case 'listingType': {
        const item = this.listingTypes.find(lt => lt.value === val);
        return item ? (isAr ? item.nameAr : item.nameEn) : (isAr ? 'للبيع' : 'For Sale');
      }
      case 'budget': {
        const item = this.budgets.find(b => b.value === val);
        return item ? (isAr ? item.nameAr : item.nameEn) : (isAr ? 'أي سعر' : 'Any Price');
      }
      default:
        return '';
    }
  }

  selectChip(chipValue: string): void {
    this.activeChip = this.activeChip === chipValue ? null : chipValue;
    // Sync chip with form
    if (this.activeChip) {
      const typeMap: Record<string, string> = {
        Villas: 'Villa',
        Apartments: 'Apartment',
        Studios: 'Studio',
        Commercial: 'Commercial',
      };
      this.searchForm.patchValue({ propertyType: typeMap[this.activeChip] });
    } else {
      this.searchForm.patchValue({ propertyType: 'All Types' });
    }
  }

  onExplore(): void {
    const { searchQuery, location, propertyType, listingType, budget } = this.searchForm.value;
    const input = (searchQuery || '').trim();

    const payload: SearchPayload = {
      search: input || undefined,
      city: location || undefined,
      type: propertyType === 'All Types' ? undefined : propertyType.toLowerCase(),
      listingType: listingType === 'For Sale' ? 'for-sale' : 'for-rent',
      ...this.budgetToRange(budget)
    };

    // Clean query params
    const queryParams = Object.fromEntries(
      Object.entries(payload).filter(([_, v]) => v != null && v !== '')
    );

    this.router.navigate(['/properties'], {
      queryParams,
      queryParamsHandling: 'merge'
    });
  }

  private budgetToRange(budget: string): { minPrice?: number; maxPrice?: number } {
    switch (budget) {
      // Rent ranges (EGP / month)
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
      // Sale ranges (EGP)
      case 'Up to 500K EGP':
      case 'Up to $500K':
        return { maxPrice: 500000 };
      case '500K – 1.5M EGP':
        return { minPrice: 500000, maxPrice: 1500000 };
      case '1.5M – 3M EGP':
      case '$1M – $3M':
        return { minPrice: 1500000, maxPrice: 3000000 };
      case '3M – 5M EGP':
        return { minPrice: 3000000, maxPrice: 5000000 };
      case '5M+ EGP':
      case '$10M+':
        return { minPrice: 5000000 };
      default:
        return {};
    }
  }
}
