import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ChangeDetectorRef,
  NgZone,
  inject,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  trigger,
  state,
  style,
  transition,
  animate,
} from '@angular/animations';
import { Subject, of } from 'rxjs';
import { takeUntil, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { SearchPayload } from './search-bar/search-bar.component';
import { QuickPropertyService } from '../../core/services/quick-property.service';
import { environment } from '../../../environments/environment';

export interface MarketStatItem {
  city?: string | { ar?: string; en?: string };
  cityAr?: string;
  cityEn?: string;
  avgPrice: number;
  avgSalePrice?: number | null;
  avgRentPrice?: number | null;
  avgPricePerSqm?: number | null;
  minPrice?: number;
  maxPrice?: number;
}

const EASE = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';

function fadeInUp(triggerName: string, delayMs: number) {
  return trigger(triggerName, [
    state('hidden', style({ opacity: 0, transform: 'translateY(40px)' })),
    state('visible', style({ opacity: 1, transform: 'translateY(0)' })),
    transition(
      'hidden => visible',
      animate(`800ms ${delayMs}ms ${EASE}`)
    ),
  ]);
}

@Component({
  selector: 'app-hero',
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.scss'],
  animations: [
    fadeInUp('eyebrow', 100),
    fadeInUp('headline1', 200),
    fadeInUp('subText', 300),
    fadeInUp('buttons', 400),
    fadeInUp('heroImage', 500),
  ],
})
export class HeroComponent implements OnInit, OnDestroy, AfterViewInit {
  private router = inject(Router);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);
  private quickPropService = inject(QuickPropertyService);
  private translate = inject(TranslateService);

  animState: 'hidden' | 'visible' = 'visible';
  private destroy$ = new Subject<void>();

  /** Real city price averages loaded from GET /api/v1/properties/market-stats */
  tickerItems: MarketStatItem[] = [];

  get currentLang(): string {
    return this.translate.currentLang || 'ar';
  }

  /** Repeat short real lists enough times so the infinite marquee never leaves empty space */
  get marqueeItems(): MarketStatItem[] {
    if (!this.tickerItems.length) return [];
    const items = [...this.tickerItems];
    while (items.length < 8) {
      items.push(...this.tickerItems);
    }
    return items;
  }

  ngOnInit(): void {
    this.loadMarketStats();
  }

  private loadMarketStats(): void {
    this.http
      .get<{ status: string; data: { stats: MarketStatItem[] } }>(
        `${environment.apiUrl}/properties/market-stats`
      )
      .pipe(
        takeUntil(this.destroy$),
        catchError(() => of(null))
      )
      .subscribe((res) => {
        if (res?.data?.stats?.length) {
          this.tickerItems = res.data.stats;
          this.cdr.markForCheck();
        }
      });
  }

  /** Safely extracts city name whether API returns cityAr/cityEn or legacy localized object */
  getCityLabel(item: MarketStatItem): string {
    const isAr = this.currentLang === 'ar';
    if (isAr && item.cityAr) return item.cityAr;
    if (!isAr && item.cityEn) return item.cityEn;
    if (item.city && typeof item.city === 'object') {
      return (isAr ? item.city.ar : item.city.en) || item.city.ar || item.city.en || '';
    }
    return (typeof item.city === 'string' ? item.city : '') || item.cityAr || item.cityEn || '';
  }

  /** Returns clean average price label (Sale preferred, else Rent) */
  getPriceLabel(item: MarketStatItem): string {
    const isAr = this.currentLang === 'ar';
    if (item.avgSalePrice && item.avgSalePrice > 0) {
      return isAr
        ? `متوسط ${this.formatPrice(item.avgSalePrice)}`
        : `Avg ${this.formatPrice(item.avgSalePrice)}`;
    }
    if (item.avgRentPrice && item.avgRentPrice > 0) {
      return isAr
        ? `إيجار ${this.formatPrice(item.avgRentPrice)}/شهر`
        : `Rent ${this.formatPrice(item.avgRentPrice)}/mo`;
    }
    return isAr
      ? `متوسط ${this.formatPrice(item.avgPrice)}`
      : `Avg ${this.formatPrice(item.avgPrice)}`;
  }

  formatPrice(amount: number): string {
    const isAr = this.currentLang === 'ar';
    if (!amount || isNaN(amount)) return '—';
    if (amount >= 1_000_000) {
      const m = (amount / 1_000_000).toFixed(amount >= 10_000_000 ? 0 : 1);
      return isAr ? `${m} مليون ج.م` : `${m}M EGP`;
    }
    if (amount >= 1_000) {
      const k = Math.round(amount / 1_000);
      return isAr ? `${k} ألف ج.م` : `${k}K EGP`;
    }
    return isAr ? `${Math.round(amount)} ج.م` : `${Math.round(amount)} EGP`;
  }

  formatSqmPrice(amount?: number | null): string {
    if (!amount || amount <= 0) return '';
    const isAr = this.currentLang === 'ar';
    return isAr
      ? `المتر ~${this.formatPrice(amount)}`
      : `~${this.formatPrice(amount)}/m²`;
  }

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      setTimeout(() =>
        this.ngZone.run(() => {
          this.animState = 'visible';
          this.cdr.detectChanges();
        }),
        50);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onExplore(payload: SearchPayload): void {
    const queryParams: any = {};
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        queryParams[key] = value;
      }
    });
    this.router.navigate(['/properties'], { queryParams });
  }

  scrollToProperties(): void {
    const el = document.getElementById('properties');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      this.router.navigate(['/properties']);
    }
  }

  navigateToAddProperty(): void {
    this.quickPropService.openModal();
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }
}
