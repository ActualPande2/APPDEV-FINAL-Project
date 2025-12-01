import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { GameData, Item } from '../game-data';

@Component({
  selector: 'app-item-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './item-detail.component.html',
  styleUrl: './item-detail.component.css'
})
export class ItemDetailComponent implements OnInit {
  itemData: Item | null = null;
  allItems: Item[] = [];
  loading = true;
  error: string | null = null;
  itemId: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private gameData: GameData
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.itemId = params['id'];
      if (this.itemId) {
        this.loadItemData();
      }
    });
  }

  loadItemData() {
    this.loading = true;
    this.error = null;

    this.gameData.items$.subscribe((data: Item[]) => {
      this.allItems = data;
      
      // Find the specific item
      const foundItem = this.gameData.getItemById(Number(this.itemId));
      this.itemData = foundItem !== undefined ? foundItem : null;
      
      if (!this.itemData) {
        this.error = 'Item not found';
      }
      
      this.loading = false;
      this.cdr.detectChanges();
    });
  }

  getIconUrl(item: Item): string {
    if (!item.iconPath) return 'https://via.placeholder.com/128?text=No+Image';
    const cleanPath = item.iconPath.toLowerCase().replace('/lol-game-data/assets/', '');
    return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/${cleanPath}`;
  }

  formatDescription(description: string): string {
    if (!description) return '';
    
    return description
      .replace(/<br>/gi, '\n')
      .replace(/<\/?mainText>/gi, '')
      .replace(/<\/?stats>/gi, '')
      .replace(/<\/?passive>/gi, '')
      .replace(/<\/?active>/gi, '')
      .replace(/<\/?rules>/gi, '')
      .replace(/<li>/gi, '• ')
      .replace(/<\/li>/gi, '\n')
      .replace(/<attention>(.*?)<\/attention>/gi, '$1')
      .replace(/<\/?[^>]+(>|$)/g, '');
  }

  getItemById(id: number): Item | undefined {
    return this.gameData.getItemById(id);
  }

  getBuildPath(): Item[] {
    if (!this.itemData || !(this.itemData as any).from || (this.itemData as any).from.length === 0) return [];
    return (this.itemData as any).from
      .map((id: number) => this.getItemById(id))
      .filter((item: Item | undefined) => item !== undefined) as Item[];
  }

  getBasicComponents(): Item[] {
    return this.getBuildPath().filter(item => !(item as any).from || (item as any).from.length === 0);
  }

  getAdvancedComponents(): Item[] {
    return this.getBuildPath().filter(item => (item as any).from && (item as any).from.length > 0);
  }

  getBuildsInto(): Item[] {
    if (!this.itemData || !(this.itemData as any).to || (this.itemData as any).to.length === 0) return [];
    return (this.itemData as any).to
      .map((id: number) => this.getItemById(id))
      .filter((item: Item | undefined) => item !== undefined) as Item[];
  }

  goBack() {
    this.router.navigate(['/items']);
  }

  retry() {
    this.loadItemData();
  }

  navigateToItem(itemId: number) {
    this.router.navigate(['/item', itemId]);
  }
}