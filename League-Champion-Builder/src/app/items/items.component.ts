import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface Item {
  id: number;
  name: string;
  description: string;
  active: boolean;
  inStore: boolean;
  from: number[];
  to: number[];
  categories: string[];
  maxStacks: number;
  price: number;
  priceTotal: number;
  iconPath: string;
  displayInItemSets: boolean;
}

@Component({
  selector: 'app-items',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './items.component.html',
  styleUrl: './items.component.css'
})
export class ItemsComponent implements OnInit {
  items: Item[] = [];
  filteredItems: Item[] = [];
  basicItems: Item[] = [];
  fullBuildItems: Item[] = [];
  loading = true;
  error: string | null = null;
  searchQuery = '';
  selectedCategory = 'all';
  sortBy = 'name';
  itemType = 'all'; 
  
  availableCategories: string[] = ['all'];

  constructor(private http: HttpClient, private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.fetchItems();
  }

  fetchItems() {
    this.loading = true;
    this.error = null;

    this.http.get<Item[]>(
      'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/items.json'
    ).subscribe({
      next: (data) => {
        console.log('Items data received:', data);
        
        let filteredData = data.filter(item => 
          item.name && 
          item.name.trim() !== '' &&
          item.displayInItemSets &&
          item.inStore &&
          item.id > 1000 && 
          !item.name.toLowerCase().includes('generated') &&
          !item.name.toLowerCase().includes('deprecated')
        );
        
        const seenIds = new Set<number>();
        this.items = filteredData.filter(item => {
          if (seenIds.has(item.id)) {
            return false;
          }
          seenIds.add(item.id);
          return true;
        });
        
        console.log('After filtering:', this.items.length);
        
        this.basicItems = this.items.filter(item => !item.from || item.from.length === 0);
        this.fullBuildItems = this.items.filter(item => item.from && item.from.length > 0);
        
        this.filteredItems = [...this.items];
        
        this.extractCategories();
        this.sortItems();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err.message || 'Failed to load items';
        this.loading = false;
        console.error('Error loading items:', err);
      }
    });
  }

  extractCategories() {
    const categoriesSet = new Set<string>();
    this.items.forEach(item => {
      if (item.categories && item.categories.length > 0) {
        item.categories.forEach(cat => {
          if (cat && cat.trim() !== '') {
            categoriesSet.add(cat);
          }
        });
      }
    });
    this.availableCategories = ['all', ...Array.from(categoriesSet).sort()];
  }

  getIconUrl(item: Item): string {
    if (!item.iconPath) return 'https://via.placeholder.com/64?text=No+Image';
    const cleanPath = item.iconPath.toLowerCase().replace('/lol-game-data/assets/', '');
    return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/${cleanPath}`;
  }

  cleanDescription(description: string): string {
    if (!description) return '';
    return description
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .substring(0, 150) + (description.length > 150 ? '...' : '');
  }

  filterItems() {
    let itemsToFilter = this.items;
    
    if (this.itemType === 'basic') {
      itemsToFilter = this.basicItems;
    } else if (this.itemType === 'fullbuild') {
      itemsToFilter = this.fullBuildItems;
    }
    
    this.filteredItems = itemsToFilter.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                           this.cleanDescription(item.description).toLowerCase().includes(this.searchQuery.toLowerCase());
      
      const matchesCategory = this.selectedCategory === 'all' || 
                             (item.categories && item.categories.includes(this.selectedCategory));
      
      return matchesSearch && matchesCategory;
    });
    
    this.sortItems();
  }

  sortItems() {
    switch (this.sortBy) {
      case 'name':
        this.filteredItems.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'price-asc':
        this.filteredItems.sort((a, b) => a.priceTotal - b.priceTotal);
        break;
      case 'price-desc':
        this.filteredItems.sort((a, b) => b.priceTotal - a.priceTotal);
        break;
    }
  }

  onSearchChange() {
    this.filterItems();
  }

  onCategoryChange() {
    this.filterItems();
  }

  onSortChange() {
    this.sortItems();
  }

  onItemTypeChange() {
    this.filterItems();
  }

  retry() {
    this.fetchItems();
  }

  selectItem(item: Item) {
    this.router.navigate(['/item', item.id]);
  }
}