import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { RegisterServiceService, User } from '../register-service.service';
import { GameData, Champion } from '../game-data'; 

interface Build {
  id: string;
  name: string;
  championAlias: string;
  championName: string;
  items: (number | null)[];
  runes: {
    primary: string;
    secondary: string;
    keystone: string;
    statShards: string[];
  };
  spells: string[];
  stats: any;
  createdAt: Date;
  createdBy: string;
  likes: number;
  likedBy: string[];
}

@Component({
  selector: 'app-homepage',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './homepage.component.html',
  styleUrl: './homepage.component.css'
})
export class HomepageComponent implements OnInit {
  currentUser: User | null = null;
  viewingUser: User | null = null;
  isViewingOwnProfile = true;
  viewingBuild: Build | null = null;
  
  isEditingUsername = false;
  newUsername = '';
  showIconPicker = false;
  profileIcons: number[] = [];
  allChampions: Champion[] = [];
  userBuilds: Build[] = [];
  
  editingSlot: number | null = null;
  searchQuery = '';

  constructor(
  private authService: RegisterServiceService,
  private http: HttpClient,
  public router: Router,
  private route: ActivatedRoute,
  private gameData: GameData 
) {}

  ngOnInit(): void {
  this.authService.currentUser.subscribe((user: User | null) => {
    this.currentUser = user;
    this.newUsername = user?.username || '';
  
    this.route.params.subscribe(params => {
      const username = params['username'];
      if (username) {
        this.loadUserProfile(username);
      } else {
        this.viewingUser = this.currentUser;
        this.isViewingOwnProfile = true;
        if (this.currentUser) {
          this.loadUserBuilds(this.currentUser.username);
        }
      }
    });
  });

  this.gameData.champions$.subscribe((data: Champion[]) => this.allChampions = data);

  this.loadProfileIcons();
}

  loadUserProfile(username: string): void {
    const storedUsers = localStorage.getItem('users');
    if (storedUsers) {
      const users: User[] = JSON.parse(storedUsers);
      const user = users.find(u => u.username === username);
      
      if (user) {
        this.viewingUser = user;
        this.isViewingOwnProfile = user.username === this.currentUser?.username;
        this.loadUserBuilds(username);
      } else {
        this.router.navigate(['/']);
      }
    } else {
      this.router.navigate(['/']);
    }
  }

  loadUserBuilds(username: string): void {
    const stored = localStorage.getItem(`builds_${username}`);
    this.userBuilds = stored ? JSON.parse(stored) : [];
  }

  viewBuild(build: Build): void {
  sessionStorage.setItem('viewingBuild', JSON.stringify(build));
  this.router.navigate(['/builder'], { 
    queryParams: { 
      view: build.id,
      user: build.createdBy 
    } 
  });
}

  loadProfileIcons(): void {
    const iconIds = [
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
      21, 22, 23, 24, 25, 26, 27, 28, 29, 588, 685, 1394, 1495, 1548,
      3150, 3370, 3379, 4219, 4220, 4221, 4222, 4223, 4224, 4225, 4226
    ];
    this.profileIcons = iconIds;
  }

  getProfileIconUrl(iconId: number): string {
    return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/profile-icons/${iconId}.jpg`;
  }

  getChampionImageUrl(championAlias: string): string {
    const champion = this.allChampions.find(c => c.alias === championAlias);
    if (!champion) return '';
    return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-icons/${champion.id}.png`;
  }

  getChampionSplashUrl(championAlias: string): string {
    if (!championAlias) return '';
    return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${championAlias}_0.jpg`;
  }

  selectProfileIcon(iconId: number): void {
    if (!this.isViewingOwnProfile) return;
    this.authService.updateProfile({ profileIcon: iconId });
    this.showIconPicker = false;
  }

  startEditingUsername(): void {
    if (!this.isViewingOwnProfile) return;
    this.isEditingUsername = true;
  }

  saveUsername(): void {
    if (!this.isViewingOwnProfile) return;
    
    if (this.newUsername && this.newUsername.trim()) {
      const trimmedUsername = this.newUsername.trim();
      
      if (trimmedUsername.includes(' ')) {
        alert('Username cannot contain spaces. Please use underscores or remove spaces.');
        return;
      }
      
      if (!this.authService.isUsernameAvailable(trimmedUsername, this.currentUser?.username)) {
        alert('Username is already taken. Please choose another one.');
        return;
      }
      
      this.authService.updateProfile({ username: trimmedUsername });
      this.isEditingUsername = false;
    }
  }

  cancelEditingUsername(): void {
    this.newUsername = this.currentUser?.username || '';
    this.isEditingUsername = false;
  }

  startEditingSlot(slotIndex: number): void {
    if (!this.isViewingOwnProfile) return;
    this.editingSlot = slotIndex;
    this.searchQuery = '';
  }

  selectChampion(championAlias: string): void {
    if (!this.isViewingOwnProfile) return;
    
    if (this.editingSlot !== null && this.currentUser) {
      const updatedFavorites = [...this.currentUser.favoriteChampions];
      updatedFavorites[this.editingSlot] = championAlias;
      this.authService.updateProfile({ favoriteChampions: updatedFavorites });
      this.editingSlot = null;
      this.searchQuery = '';
    }
  }

  getFilteredChampions(): Champion[] {
    if (!this.searchQuery) return this.allChampions;
    const query = this.searchQuery.toLowerCase();
    return this.allChampions.filter(champ => 
      champ.name.toLowerCase().includes(query) ||
      champ.alias.toLowerCase().includes(query)
    );
  }

  getFavoriteChampionName(championAlias: string): string {
    if (!championAlias) return 'Not Set';
    const champion = this.allChampions.find(c => c.alias === championAlias);
    return champion ? champion.name : championAlias;
  }

  getFavoriteChampionKey(championAlias: string): string {
    if (!championAlias) return '';
    return championAlias;
  }

  getSpellsDisplay(spells: string[]): string {
    return spells.filter(s => s).join(' + ') || 'No Spells';
  }
}