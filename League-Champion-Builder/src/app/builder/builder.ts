import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { RegisterServiceService, User } from '../register-service.service';
import { GameData } from '../game-data';

interface Champion {
  id: number;
  name: string;
  alias: string;
  squarePortraitPath: string;
  roles: string[];
}

interface SummonerSpell {
  id: number;
  name: string;
  description: string;
  iconPath: string;
  cooldown: number;
  gameModes: string[];
}

interface Item {
  id: number;
  name: string;
  description: string;
  iconPath: string;
  priceTotal: number;
  categories: string[];
  displayInItemSets?: boolean;
  inStore?: boolean;
}

interface BuildStats {
  attackDamage: number;
  abilityPower: number;
  attackSpeed: number;
  critChance: number;
  armor: number;
  magicResist: number;
  health: number;
  mana: number;
  healthRegen: number;
  manaRegen: number;
  lifeSteal: number;
  movementSpeed: number;
  cooldownReduction: number;
  armorPenetration: number;
  magicPenetration: number;
}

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
  stats: BuildStats;
  createdAt: Date;
  createdBy: string;
  likes: number;
  likedBy: string[];
}

interface ItemPassive {
  name: string;
  description: string;
}

@Component({
  selector: 'app-builder',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './builder.html',
  styleUrl: './builder.css'
})
export class Builder implements OnInit {
  currentUser: User | null = null;
  champions: Champion[] = [];
  allItems: Item[] = [];
  summonerSpells: SummonerSpell[] = [];
  
  viewMode: 'gallery' | 'create' | 'view' = 'gallery';
  viewingBuild: Build | null = null;
  
  selectedChampion: Champion | null = null;
  selectedItems: (Item | null)[] = [null, null, null, null, null, null];
  selectedRunes = {
    primary: '',
    secondary: '',
    keystone: '',
    statShards: ['', '', '']
  };
  selectedSpells: string[] = ['', ''];
  buildName = '';
  

  selectingChampion = false;
  selectingItemSlot: number | null = null;
  selectingSpellSlot: number | null = null;
  
  searchQuery = '';
  itemSearchQuery = '';
  
  allBuilds: Build[] = [];
  filteredBuilds: Build[] = [];
  filterBy: 'all' | 'mine' | 'popular' = 'all';
  
 

selectingRuneType: 'primary' | 'keystone' | 'secondary' | 'shard1' | 'shard2' | 'shard3' | null = null;


availableRunes = {
  primary: ['Precision', 'Domination', 'Sorcery', 'Resolve', 'Inspiration'],
  keystones: {
    'Precision': ['Press_the_Attack', 'Fleet_Footwork', 'Conqueror'],
    'Domination': ['Electrocute', 'Predator', 'Dark_Harvest', 'Hail_of_Blades'],
    'Sorcery': ['Summon_Aery', 'Arcane_Comet', 'Phase_Rush'],
    'Resolve': ['Grasp_of_the_Undying', 'Guardian'],
    'Inspiration': ['Glacial_Augment', 'Unsealed_Spellbook', 'First_Strike']
  } as Record<string, string[]>,
  statShards: [
    'Absolute_Focus',
    'Absorb_Life',
    'Approach_Velocity',
    'Biscuit_Delivery',
    'Bone_Plating',
    'Celestial_Body',
    'Cheap_Shot',
    'Chrysalis',
    'Conditioning',
    'Cosmic_Insight',
    'Coup_de_Grace',
    'Cut_Down',
    'Demolish',
    'Eyeball_Collection',
    'Font_of_Life',
    'Gathering_Storm',
    'Ghost_Poro',
    'Hextech_Flashtraption',
    'Ingenious_Hunter',
    'Iron_Skin',
    'Last_Stand',
    'Legend_Alacrity',
    'Legend_Bloodline',
    'Magical_Footwear',
    'Manaflow_Band',
    'Mirror_Shell',
    'Overgrowth',
    'Phase_Rush',
    'Presence_of_Mind',
    'Relentless_Hunter',
    'Revitalize',
    'Scorch',
    'Second_Wind',
    'Sudden_Impact',
    'Time_Warp_Tonic',
    'Transcendence',
    'Treasure_Hunter',
    'Ultimate_Hunter',
    'Unflinching',
    'Waterwalking',
    'Zombie_Ward'
  ]
};


getRunePathIconUrl(pathName: string): string {
  if (!pathName) return '';
  
  const pathIcons: Record<string, string> = {
    'Precision': 'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/styles/precision/conqueror/conqueror.png',
    'Domination': 'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/styles/domination/electrocute/electrocute.png',
    'Sorcery': 'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/styles/sorcery/arcanecomet/arcanecomet.png',
    'Resolve': 'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/styles/resolve/graspoftheundying/graspoftheundying.png',
    'Inspiration': 'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/styles/inspiration/glacialaugment/glacialaugment.png'
  };
  
  return pathIcons[pathName] || '';
}



   getRuneImageUrl(runeName: string, pathName?: string): string {
  if (!runeName) return '';
  

  const cleanName = runeName.toLowerCase().replace(/_/g, '');
  
  if (pathName) {
    return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/styles/${pathName.toLowerCase()}/${cleanName}/${cleanName}.png`;
  }
  
  const shardPaths: Record<string, string> = {
    'absolutefocus': 'sorcery',
    'absorblife': 'precision',
    'approachvelocity': 'resolve',
    'biscuitdelivery': 'inspiration',
    'boneplating': 'resolve',
    'cashback': 'inspiration',
    'celerity': 'sorcery',
    'celestialbody': 'inspiration',
    'cheapshot': 'domination',
    'chrysalis': 'resolve',
    'conditioning': 'resolve',
    'cosmicinsight': 'inspiration',
    'coupdegrace': 'precision',
    'cutdown': 'precision',
    'demolish': 'resolve',
    'eyeballcollection': 'domination',
    'fontoflife': 'resolve',
    'futuremarket': 'inspiration',
    'gatheringstorm': 'sorcery',
    'ghostporo': 'domination',
    'hextechflashtraption': 'inspiration',
    'ingenioushunter': 'domination',
    'ironskin': 'resolve',
    'jackofalltrades': 'inspiration',
    'laststand': 'sorcery',
    'legendalacrity': 'precision',
    'legendbloodline': 'precision',
    'legendtenacity': 'precision',
    'magicalfootwear': 'inspiration',
    'manaflowband': 'sorcery',
    'mirrorshell': 'resolve',
    'nimbuscloak': 'sorcery',
    'nullifyingorb': 'sorcery',
    'overgrowth': 'resolve',
    'overheal': 'precision',
    'perfecttiming': 'inspiration',
    'perseverance': 'precision',
    'phaserush': 'sorcery',
    'potionduration': 'inspiration',
    'presenceofmind': 'precision',
    'relentlesshunter': 'domination',
    'revitalize': 'resolve',
    'scorch': 'sorcery',
    'secondwind': 'resolve',
    'shieldbash': 'resolve',
    'slightlymagicalboots': 'inspiration',
    'suddenimpact': 'domination',
    'tasteofblood': 'domination',
    'timewarptonic': 'inspiration',
    'transcendence': 'sorcery',
    'treasurehunter': 'domination',
    'tripletonic': 'inspiration',
    'ultimatehunter': 'domination',
    'unflinching': 'sorcery',
    'veteranaftshock': 'resolve',
    'waterwalking': 'sorcery',
    'zombieward': 'domination'
  };
  
  const shardPath = shardPaths[cleanName];
  if (shardPath) {
    return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/styles/${shardPath}/${cleanName}/${cleanName}.png`;
  }
  
  return '';
}

formatRuneName(runeName: string): string {
  return runeName.replace(/_/g, ' ');
}

selectPrimaryPath(path: string): void {
  this.selectedRunes.primary = path;
  if (this.selectedRunes.keystone) {
    const keystones = this.availableRunes.keystones[path];
    if (!keystones || !keystones.includes(this.selectedRunes.keystone.replace(/ /g, '_'))) {
      this.selectedRunes.keystone = '';
    }
  }
  this.selectingRuneType = null;
}

selectKeystone(keystone: string): void {
  this.selectedRunes.keystone = keystone;
  this.selectingRuneType = null;
}

selectSecondaryPath(path: string): void {
  if (path === this.selectedRunes.primary) {
    return;
  }
  this.selectedRunes.secondary = path;
  this.selectingRuneType = null;
}

selectStatShard(shard: string, slotIndex: number): void {
  this.selectedRunes.statShards[slotIndex] = shard;
  this.selectingRuneType = null;
}

getAvailableKeystones(): string[] {
  if (!this.selectedRunes.primary) return [];
  return this.availableRunes.keystones[this.selectedRunes.primary] || [];
}

openRuneSelector(type: 'primary' | 'keystone' | 'secondary' | 'shard1' | 'shard2' | 'shard3'): void {

  if (type === 'keystone' && !this.selectedRunes.primary) {
    alert('Please select a primary path first!');
    return;
  }
  this.selectingRuneType = type;
}

  constructor(
    private authService: RegisterServiceService,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
    private gameData: GameData
) {}

  ngOnInit(): void {
  this.authService.currentUser.subscribe((user: User | null) => {
    this.currentUser = user;
  });
  
  this.gameData.champions$.subscribe((data: Champion[]) => this.champions = data);
this.gameData.items$.subscribe((data: Item[]) => this.allItems = data);
this.gameData.spells$.subscribe((data: SummonerSpell[]) => this.summonerSpells = data);

  this.loadAllBuilds();
  
  this.route.queryParams.subscribe(params => {
    if (params['view'] && params['user']) {
      const buildId = params['view'];
      const username = params['user'];
      
      const storedBuild = sessionStorage.getItem('viewingBuild');
      if (storedBuild) {
        this.viewingBuild = JSON.parse(storedBuild);
        this.viewMode = 'view';
        sessionStorage.removeItem('viewingBuild'); 
      } else {
        const builds = this.getUserBuilds(username);
        const build = builds.find(b => b.id === buildId);
        if (build) {
          this.viewingBuild = build;
          this.viewMode = 'view';
        }
      }
    }
  });
}
  loadAllBuilds(): void {
    const builds: Build[] = [];
    const users = this.getAllUsers();
    
    users.forEach(username => {
      const userBuilds = this.getUserBuilds(username);
      builds.push(...userBuilds);
    });
    
    this.allBuilds = builds.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    this.applyFilter();
  }

  getAllUsers(): string[] {
    const users: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('builds_')) {
        users.push(key.replace('builds_', ''));
      }
    }
    return users;
  }

  getUserBuilds(username: string): Build[] {
    const stored = localStorage.getItem(`builds_${username}`);
    return stored ? JSON.parse(stored) : [];
  }

  applyFilter(): void {
    if (this.filterBy === 'mine') {
      this.filteredBuilds = this.allBuilds.filter(b => b.createdBy === this.currentUser?.username);
    } else if (this.filterBy === 'popular') {
      this.filteredBuilds = [...this.allBuilds].sort((a, b) => b.likes - a.likes);
    } else {
      this.filteredBuilds = this.allBuilds;
    }
  }

  setFilter(filter: 'all' | 'mine' | 'popular'): void {
    this.filterBy = filter;
    this.applyFilter();
  }

  likeBuild(build: Build): void {
    if (!this.currentUser) return;
    
    const username = this.currentUser.username;
    const builds = this.getUserBuilds(build.createdBy);
    const buildIndex = builds.findIndex(b => b.id === build.id);
    
    if (buildIndex !== -1) {
      if (!builds[buildIndex].likedBy) {
        builds[buildIndex].likedBy = [];
      }
      
      const likedIndex = builds[buildIndex].likedBy.indexOf(username);
      if (likedIndex > -1) {
        builds[buildIndex].likedBy.splice(likedIndex, 1);
        builds[buildIndex].likes--;
      } else {
        builds[buildIndex].likedBy.push(username);
        builds[buildIndex].likes++;
      }
      
      localStorage.setItem(`builds_${build.createdBy}`, JSON.stringify(builds));
      this.loadAllBuilds();
    }
  }

  hasLiked(build: Build): boolean {
    return build.likedBy?.includes(this.currentUser?.username || '') || false;
  }

  goToUserProfile(username: string): void {
    this.router.navigate(['/profile', username]);
  }

  startCreatingBuild(): void {
    this.viewMode = 'create';
    this.resetBuild();
  }

  backToGallery(): void {
    this.viewMode = 'gallery';
    this.viewingBuild = null;
    this.resetBuild();
  }

  viewBuild(build: Build): void {
    this.viewingBuild = build;
    this.viewMode = 'view';
  }

  getChampionImageUrl(champion: Champion): string {
    return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-icons/${champion.id}.png`;
  }

  getProfileIconUrl(iconId: number): string {
  return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/profile-icons/${iconId}.jpg`;
}

  getChampionSplashUrl(championAlias: string): string {
    if (!championAlias) return '';
    return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${championAlias}_0.jpg`;
  }

  getSpellIconUrl(spell: SummonerSpell): string {
    if (!spell.iconPath) return '';
    const cleanPath = spell.iconPath.toLowerCase().replace('/lol-game-data/assets/', '');
    return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/${cleanPath}`;
  }

  getSpellByName(spellName: string): SummonerSpell | undefined {
    return this.summonerSpells.find(s => s.name === spellName);
  }

  getSpellsDisplay(spells: string[]): string {
    return spells.filter(s => s).join(' + ') || 'None';
  }

  getSpellsByNames(spellNames: string[]): SummonerSpell[] {
    return spellNames
      .map(name => this.summonerSpells.find(s => s.name === name))
      .filter((spell): spell is SummonerSpell => spell !== undefined);
  }

  getItemIconUrl(item: Item): string {
    if (!item.iconPath) return '';
    const cleanPath = item.iconPath.toLowerCase().replace('/lol-game-data/assets/', '');
    return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/${cleanPath}`;
  }

  getItemById(itemId: number): Item | null {
    return this.allItems.find(item => item.id === itemId) || null;
  }

  selectChampion(champion: Champion): void {
    this.selectedChampion = champion;
    this.selectingChampion = false;
    this.searchQuery = '';
  }

  selectItem(item: Item): void {
    if (this.selectingItemSlot !== null) {
      this.selectedItems[this.selectingItemSlot] = item;
      this.selectingItemSlot = null;
      this.itemSearchQuery = '';
    }
  }

  removeItem(index: number): void {
    this.selectedItems[index] = null;
  }

  selectSpell(spell: SummonerSpell): void {
    if (this.selectingSpellSlot !== null) {
      this.selectedSpells[this.selectingSpellSlot] = spell.name;
      this.selectingSpellSlot = null;
    }
  }

  getFilteredChampions(): Champion[] {
    if (!this.searchQuery) return this.champions;
    const query = this.searchQuery.toLowerCase();
    return this.champions.filter(c => c.name.toLowerCase().includes(query));
  }

  getFilteredItems(): Item[] {
    if (!this.itemSearchQuery) return this.allItems;
    const query = this.itemSearchQuery.toLowerCase();
    return this.allItems.filter(i => i.name.toLowerCase().includes(query));
  }

  
  getTotalCost(): number {
    return this.selectedItems.reduce((total, item) => {
      return total + (item?.priceTotal || 0);
    }, 0);
  }

  hasNoItems(): boolean {
    return this.selectedItems.every(item => !item);
  }

  saveBuild(): void {
    if (!this.currentUser || !this.selectedChampion) {
      alert('Please select a champion first!');
      return;
    }

    if (!this.buildName.trim()) {
      alert('Please enter a build name!');
      return;
    }

    const build: Build = {
      id: Date.now().toString(),
      name: this.buildName,
      championAlias: this.selectedChampion.alias,
      championName: this.selectedChampion.name,
      items: this.selectedItems.map(item => item?.id || null),
      runes: { ...this.selectedRunes },
      spells: [...this.selectedSpells],
      stats: this.calculateStats(),
      createdAt: new Date(),
      createdBy: this.currentUser.username,
      likes: 0,
      likedBy: []
    };

    const builds = this.getUserBuilds(this.currentUser.username);
    builds.push(build);
    localStorage.setItem(`builds_${this.currentUser.username}`, JSON.stringify(builds));

    alert('Build saved successfully!');
    this.loadAllBuilds();
    this.backToGallery();
  }

  resetBuild(): void {
    this.selectedChampion = null;
    this.selectedItems = [null, null, null, null, null, null];
    this.selectedRunes = {
      primary: '',
      secondary: '',
      keystone: '',
      statShards: ['', '', '']
    };
    this.selectedSpells = ['', ''];
    this.buildName = '';
  }

  deleteBuild(build: Build): void {
    if (!this.currentUser || build.createdBy !== this.currentUser.username) {
      alert('You can only delete your own builds!');
      return;
    }

    if (!confirm('Are you sure you want to delete this build?')) {
      return;
    }

    const builds = this.getUserBuilds(this.currentUser.username);
    const filtered = builds.filter(b => b.id !== build.id);
    localStorage.setItem(`builds_${this.currentUser.username}`, JSON.stringify(filtered));
    this.loadAllBuilds();
  }
  

hasStatShards(build: Build): boolean {
  return build.runes.statShards.some(shard => shard && shard.trim() !== '');
}


getStatShardsDisplay(build: Build): string {
  const shards = build.runes.statShards.filter(shard => shard && shard.trim() !== '');
  return shards.length > 0 ? shards.join(', ') : 'None';
}

getViewBuildTotalCost(build: Build): number {
  let total = 0;
  for (const itemId of build.items) {
    if (itemId) {
      const item = this.getItemById(itemId);
      if (item) {
        total += item.priceTotal;
      }
    }
  }
  return total;
}

private extractItemStats(description: string): Partial<BuildStats> {
  const stats: Partial<BuildStats> = {};
  
  const cleanDesc = description.replace(/<br>/gi, '\n').replace(/<[^>]*>/g, ' ');
  
  const desc = cleanDesc.toLowerCase();
  
 
  const patterns = {
    attackDamage: [
      /(\d+)\s*attack damage/gi,
      /attack damage[:\s]+(\d+)/gi,
      /(\d+)\s*ad(?:\s|$)/gi
    ],
    abilityPower: [
      /(\d+)\s*ability power/gi,
      /ability power[:\s]+(\d+)/gi,
      /(\d+)\s*ap(?:\s|$)/gi
    ],
    attackSpeed: [
      /(\d+)%?\s*attack speed/gi,
      /attack speed[:\s]+(\d+)%?/gi
    ],
    critChance: [
      /(\d+)%?\s*critical strike chance/gi,
      /critical strike[:\s]+(\d+)%?/gi,
      /(\d+)%?\s*crit(?:ical)?(?:\s|$)/gi
    ],
    armor: [
      /(\d+)\s*armor(?!\s*penetration)/gi,
      /armor[:\s]+(\d+)(?!\s*penetration)/gi
    ],
    magicResist: [
      /(\d+)\s*magic resis(?:t|tance)/gi,
      /magic resis(?:t|tance)[:\s]+(\d+)/gi
    ],
    health: [
      /(\d+)\s*health(?!\s*regen)/gi,
      /health[:\s]+(\d+)(?!\s*regen)/gi
    ],
    mana: [
      /(\d+)\s*mana(?!\s*regen)/gi,
      /mana[:\s]+(\d+)(?!\s*regen)/gi
    ],
    healthRegen: [
      /(\d+)%?\s*base health regen/gi,
      /(\d+)%?\s*health regen/gi,
      /health regen[:\s]+(\d+)%?/gi
    ],
    manaRegen: [
      /(\d+)%?\s*base mana regen/gi,
      /(\d+)%?\s*mana regen/gi,
      /mana regen[:\s]+(\d+)%?/gi
    ],
    lifeSteal: [
      /(\d+)%?\s*life steal/gi,
      /life steal[:\s]+(\d+)%?/gi,
      /(\d+)%?\s*omnivamp/gi
    ],
    movementSpeed: [
      /(\d+)%?\s*move(?:ment)?\s*speed/gi,
      /move(?:ment)?\s*speed[:\s]+(\d+)%?/gi
    ],
    cooldownReduction: [
      /(\d+)\s*ability haste/gi,
      /ability haste[:\s]+(\d+)/gi,
      /(\d+)%?\s*cooldown reduction/gi
    ],
    armorPenetration: [
      /(\d+)%?\s*armor penetration/gi,
      /(\d+)\s*lethality/gi,
      /lethality[:\s]+(\d+)/gi
    ],
    magicPenetration: [
      /(\d+)%?\s*magic penetration/gi,
      /magic penetration[:\s]+(\d+)%?/gi
    ]
  };


  for (const [statName, regexArray] of Object.entries(patterns)) {
    const foundValues = new Set<number>(); 
    
    for (const pattern of regexArray) {
      pattern.lastIndex = 0;
      
      let match;
      while ((match = pattern.exec(desc)) !== null) {
        const numStr = match[1] || match[2];
        if (numStr) {
          const value = parseInt(numStr);
          if (!isNaN(value) && value > 0) {
            foundValues.add(value);
          }
        }
      }
    }
    
    if (foundValues.size > 0) {
      stats[statName as keyof BuildStats] = Array.from(foundValues).reduce((a, b) => a + b, 0);
    }
  }
  
  return stats;
}

calculateStats(): BuildStats {
  const stats: BuildStats = {
    attackDamage: 0,
    abilityPower: 0,
    attackSpeed: 0,
    critChance: 0,
    armor: 0,
    magicResist: 0,
    health: 0,
    mana: 0,
    healthRegen: 0,
    manaRegen: 0,
    lifeSteal: 0,
    movementSpeed: 0,
    cooldownReduction: 0,
    armorPenetration: 0,
    magicPenetration: 0
  };

  this.selectedItems.forEach(item => {
    if (item) {
      const itemStats = this.extractItemStats(item.description);
      
  
      for (const [key, value] of Object.entries(itemStats)) {
        if (value !== undefined) {
          stats[key as keyof BuildStats] += value;
        }
      }
    }
  });

  return stats;
}

getViewBuildStats(build: Build): BuildStats {
  const stats: BuildStats = {
    attackDamage: 0,
    abilityPower: 0,
    attackSpeed: 0,
    critChance: 0,
    armor: 0,
    magicResist: 0,
    health: 0,
    mana: 0,
    healthRegen: 0,
    manaRegen: 0,
    lifeSteal: 0,
    movementSpeed: 0,
    cooldownReduction: 0,
    armorPenetration: 0,
    magicPenetration: 0
  };


  build.items.forEach(itemId => {
    if (itemId) {
      const item = this.getItemById(itemId);
      if (item) {
        const itemStats = this.extractItemStats(item.description);
        
        for (const [key, value] of Object.entries(itemStats)) {
          if (value !== undefined) {
            stats[key as keyof BuildStats] += value;
          }
        }
      }
    }
  });

  return stats;
}

hasAnyStats(stats: BuildStats): boolean {
  return Object.values(stats).some(value => value > 0);
}
private isStatLine(text: string): boolean {
  const statKeywords = [
    'attack damage', 'ability power', 'attack speed', 'critical strike',
    'armor', 'magic resist', 'health', 'mana', 'ability haste',
    'life steal', 'movement speed', 'lethality', 'armor penetration'
  ];
  
  const lowerText = text.toLowerCase();
  return statKeywords.some(keyword => lowerText.includes(keyword) && /^\s*\d+/.test(lowerText));
}

getItemPassives(): { item: Item, passives: ItemPassive[] }[] {
  const result: { item: Item, passives: ItemPassive[] }[] = [];
  
  this.selectedItems.forEach(item => {
    if (item) {
      const passives = this.extractItemPassives(item.description);
      if (passives.length > 0) {
        result.push({ item, passives });
      }
    }
  });
  
  return result;
}

getViewBuildPassives(build: Build): { item: Item | null, passives: ItemPassive[] }[] {
  const result: { item: Item | null, passives: ItemPassive[] }[] = [];
  
  build.items.forEach(itemId => {
    if (itemId) {
      const item = this.getItemById(itemId);
      if (item) {
        const passives = this.extractItemPassives(item.description);
        if (passives.length > 0) {
          result.push({ item, passives });
        }
      }
    }
  });
  
  return result;
}

private extractItemPassives(description: string): ItemPassive[] {
  const passives: ItemPassive[] = [];
  
  const passiveNameRegex = /<passive>([^<]+)<\/passive>/gi;
  const matches = [...description.matchAll(passiveNameRegex)];
  
  if (matches.length > 0) {
    for (const match of matches) {
      let passiveName = match[1].trim();
      
      passiveName = passiveName.replace(/:$/, '').trim();
      
      passiveName = passiveName
        .replace(/^UNIQUE\s*[-–—]\s*/i, '')
        .replace(/^UNIQUE\s*/i, '')
        .replace(/^PASSIVE\s*[-–—]\s*/i, '')
        .replace(/^PASSIVE\s*/i, '')
        .replace(/^ACTIVE\s*[-–—]\s*/i, '')
        .replace(/^ACTIVE\s*/i, '')
        .replace(/^MYTHIC\s*PASSIVE\s*[-–—]\s*/i, '')
        .replace(/^MYTHIC\s*PASSIVE\s*/i, '')
        .replace(/^MYTHIC\s*[-–—]\s*/i, '')
        .replace(/^MYTHIC\s*/i, '')
        .trim();
      
      const matchEnd = match.index! + match[0].length;
      
      let restOfDescription = description.substring(matchEnd);
      
      const nextTagIndex = restOfDescription.search(/<[a-zA-Z]/);
      if (nextTagIndex > 0) {
        restOfDescription = restOfDescription.substring(0, nextTagIndex);
      }
      
      let desc = restOfDescription
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (desc.length > 15 && !this.isStatLine(desc)) {
        passives.push({ name: passiveName, description: desc });
      }
    }
    
    return passives;
  }
  
  const withoutTags = description.replace(/<[^>]*>/g, '|').replace(/&nbsp;/g, ' ');
  const sections = withoutTags.split(/\|+/).map(s => s.trim()).filter(s => s.length > 0);
  
  for (const section of sections) {
    if (section.length < 15) continue;
    if (this.isStatLine(section)) continue;
    if (/^[\d\s%+]+$/.test(section)) continue;
    
    const lower = section.toLowerCase();
    
    const hasGameplayText = 
      lower.includes('passive') || 
      lower.includes('unique') || 
      lower.includes('active') ||
      lower.includes('mythic') ||
      lower.includes('deal') ||
      lower.includes('grant') ||
      lower.includes('gain') ||
      lower.includes('increase') ||
      lower.includes('reduce') ||
      lower.includes('when') ||
      lower.includes('after') ||
      lower.includes('enemy') ||
      lower.includes('enemies') ||
      lower.includes('target') ||
      lower.includes('champion') ||
      (lower.includes('attack') && section.length > 30) ||
      (lower.includes('damage') && section.length > 30);
    
    if (!hasGameplayText) continue;
    
    const colonIndex = section.indexOf(':');
    
    if (colonIndex > 0 && colonIndex < 100) {
      let name = section.substring(0, colonIndex).trim();
      const desc = section.substring(colonIndex + 1).trim();
      
      if (desc.length < 15 || this.isStatLine(desc)) continue;
      
      name = name
        .replace(/^UNIQUE\s*[-–—]\s*/i, '')
        .replace(/^UNIQUE\s*/i, '')
        .replace(/^PASSIVE\s*[-–—]\s*/i, '')
        .replace(/^PASSIVE\s*/i, '')
        .replace(/^ACTIVE\s*[-–—]\s*/i, '')
        .replace(/^ACTIVE\s*/i, '')
        .replace(/^MYTHIC\s*PASSIVE\s*[-–—]\s*/i, '')
        .replace(/^MYTHIC\s*PASSIVE\s*/i, '')
        .replace(/^MYTHIC\s*[-–—]\s*/i, '')
        .replace(/^MYTHIC\s*/i, '')
        .trim();
      
      if (!name || /^(passive|unique|active|mythic)$/i.test(name)) {
        const words = desc.split(/\s+/);
        const meaningfulWords = words.filter(w => 
          w.length > 3 && 
          !/^(the|and|for|with|your|this|that|when|each|from|into|upon)$/i.test(w)
        );
        
        if (meaningfulWords.length >= 2) {
          name = meaningfulWords.slice(0, 2).join(' ');
        } else if (meaningfulWords.length === 1) {
          name = meaningfulWords[0];
        } else {
          name = 'Passive Effect';
        }
      }
      
      passives.push({ name, description: desc });
    }
  }
  
  return passives;
}


}