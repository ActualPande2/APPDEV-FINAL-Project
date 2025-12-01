import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { GameData, Champion } from '../game-data'; 

@Component({
  selector: 'app-champions',
  standalone: true,
  imports: [CommonModule, FormsModule],
    templateUrl: './champions.component.html',
  styleUrl: './champions.component.css'
})
export class ChampionsComponent implements OnInit {
  champions: Champion[] = [];  // Changed from ChampionSummary[]
  filteredChampions: Champion[] = [];  // Changed from ChampionSummary[]
  loading = true;
  error: string | null = null;
  searchQuery = '';
  selectedRole = 'all';
  
  availableRoles: string[] = ['all'];

  constructor(
    private http: HttpClient, 
    private router: Router, 
    private cdr: ChangeDetectorRef,
    private gameData: GameData 
  ) {}

  ngOnInit() {
  this.gameData.champions$.subscribe((data: Champion[]) => {
    this.champions = data;
    this.filteredChampions = [...this.champions];
    this.extractRoles();
    this.loading = false;
    this.cdr.detectChanges();
  });
}
  extractRoles() {
    const rolesSet = new Set<string>();
    this.champions.forEach(champ => {
      if (champ.roles) {
        champ.roles.forEach(role => rolesSet.add(role));
      }
    });
    this.availableRoles = ['all', ...Array.from(rolesSet).sort()];
  }

  getSplashUrl(champion: Champion): string {  // Changed from ChampionSummary
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${champion.alias}_0.jpg`;
}

  filterChampions() {
    this.filteredChampions = this.champions.filter(champ => {
      const matchesSearch = champ.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                           champ.alias.toLowerCase().includes(this.searchQuery.toLowerCase());
      
      const matchesRole = this.selectedRole === 'all' || 
                         (champ.roles && champ.roles.includes(this.selectedRole));
      
      return matchesSearch && matchesRole;
    });
  }

  onSearchChange() {
    this.filterChampions();
  }

  onRoleChange() {
    this.filterChampions();
  }

  selectChampion(champion: Champion) {  
  this.router.navigate(['/champion', champion.id]);
}
}