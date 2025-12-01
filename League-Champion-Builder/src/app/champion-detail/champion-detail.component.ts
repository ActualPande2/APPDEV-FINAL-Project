import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { GameData } from '../game-data';

interface ChampionData {
  id: number;
  name: string;
  alias: string;
  title: string;
  shortBio: string;
  tacticalInfo: {
    style: number;
    difficulty: number;
    damageType: string;
  };
  playstyleInfo: {
    damage: number;
    durability: number;
    crowdControl: number;
    mobility: number;
    utility: number;
  };
  squarePortraitPath: string;
  roles: string[];
  passive: {
    name: string;
    abilityIconPath: string;
    description: string;
  };
  spells: Array<{
    spellKey: string;
    name: string;
    abilityIconPath: string;
    description: string;
  }>;
  skins?: Array<{
    id: number;
    name: string;
    splashPath: string;
    uncenteredSplashPath: string;
    tilePath: string;
    loadScreenPath: string;
    skinType: string;
    isBase: boolean;
  }>;
}

@Component({
  selector: 'app-champion-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './champion-detail.component.html',
  styleUrl: './champion-detail.component.css'
})
export class ChampionDetailComponent implements OnInit {
  championData: ChampionData | null = null;
  loading = true;
  error: string | null = null;
  championId: string | null = null;
  selectedAbility: string = 'passive';
  currentSkinIndex: number = 0;
  skinImageError: boolean = false;
  fallbackImage: string = 'https://i.redd.it/fej94dm1q2361.jpg';

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private gameData: GameData
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.championId = params['id'];
      if (this.championId) {
        this.fetchChampionData();
      }
    });
  }

  fetchChampionData() {
    this.loading = true;
    this.error = null;

    const url = `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champions/${this.championId}.json`;
    console.log('Fetching champion from:', url);

    this.http.get<ChampionData>(url).subscribe({
      next: (data) => {
        console.log('Champion data received:', data);
        this.championData = data;
        this.selectedAbility = 'passive';
        this.currentSkinIndex = 0;
        this.loading = false;
        this.cdr.detectChanges();
        console.log('Champion loaded successfully');
      },
      error: (err) => {
        console.error('Error details:', err);
        this.error = err.message || 'Failed to load champion data';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getImageUrl(path: string): string {
    if (!path) return '';
    const cleanPath = path.toLowerCase().replace('/lol-game-data/assets/', '');
    return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/${cleanPath}`;
  }

  getSplashUrl(): string {
    if (!this.championData) return '';
    return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${this.championData.alias}_0.jpg`;
  }

  selectAbility(abilityKey: string) {
    this.selectedAbility = abilityKey;
  }

  getSelectedAbilityData() {
    if (!this.championData) return null;
    
    if (this.selectedAbility === 'passive') {
      return this.championData.passive;
    }
    
    return this.championData.spells.find(spell => spell.spellKey === this.selectedAbility);
  }

  retry() {
    this.fetchChampionData();
  }

  goBack() {
    this.router.navigate(['/champions']);
  }

  nextSkin() {
    if (this.championData?.skins && this.championData.skins.length > 0) {
      this.currentSkinIndex = (this.currentSkinIndex + 1) % this.championData.skins.length;
      this.skinImageError = false; 
    }
  }

  previousSkin() {
    if (this.championData?.skins && this.championData.skins.length > 0) {
      this.currentSkinIndex = (this.currentSkinIndex - 1 + this.championData.skins.length) % this.championData.skins.length;
      this.skinImageError = false; 
    }
  }

  getCurrentSkin() {
    if (!this.championData?.skins || this.championData.skins.length === 0) return null;
    return this.championData.skins[this.currentSkinIndex];
  }

  getCurrentSkinSplash(): string {
    if (this.skinImageError) {
      return this.fallbackImage;
    }
    
    const skin = this.getCurrentSkin();
    if (!skin) return this.getSplashUrl();
    
    return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${this.championData?.alias}_${this.currentSkinIndex}.jpg`;
  }

  onSkinImageError() {
    this.skinImageError = true;
  }
}