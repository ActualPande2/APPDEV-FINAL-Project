import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Champion {
  id: number;
  name: string;
  alias: string;
  squarePortraitPath: string;
  roles: string[];
}

export interface SummonerSpell {
  id: number;
  name: string;
  description: string;
  iconPath: string;
  cooldown: number;
  gameModes: string[];
}

export interface Item {
  id: number;
  name: string;
  description: string;
  iconPath: string;
  priceTotal: number;
  categories: string[];
  displayInItemSets?: boolean;
  inStore?: boolean;
  active?: boolean;
  from?: number[];
  to?: number[];
  maxStacks?: number;
  price?: number;
}

export interface RuneData {
  primary: string[];
  keystones: Record<string, string[]>;
  statShards: string[];
}

@Injectable({
  providedIn: 'root'
})
export class GameData{
  private championsSubject = new BehaviorSubject<Champion[]>([]);
  private itemsSubject = new BehaviorSubject<Item[]>([]);
  private spellsSubject = new BehaviorSubject<SummonerSpell[]>([]);
  
  public champions$ = this.championsSubject.asObservable();
  public items$ = this.itemsSubject.asObservable();
  public spells$ = this.spellsSubject.asObservable();
  
  public availableRunes: RuneData = {
    primary: ['Precision', 'Domination', 'Sorcery', 'Resolve', 'Inspiration'],
    keystones: {
      'Precision': ['Press_the_Attack', 'Fleet_Footwork', 'Conqueror'],
      'Domination': ['Electrocute', 'Predator', 'Dark_Harvest', 'Hail_of_Blades'],
      'Sorcery': ['Summon_Aery', 'Arcane_Comet', 'Phase_Rush'],
      'Resolve': ['Grasp_of_the_Undying', 'Guardian'],
      'Inspiration': ['Glacial_Augment', 'Unsealed_Spellbook', 'First_Strike']
    },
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
  
  private dataLoaded = false;

  constructor(private http: HttpClient) {
    this.loadAllData();
  }

  private loadAllData(): void {
    if (this.dataLoaded) return;
    
    this.loadChampions();
    this.loadItems();
    this.loadSummonerSpells();
    this.dataLoaded = true;
  }

  private loadChampions(): void {
    this.http.get<Champion[]>('https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-summary.json')
      .subscribe(data => {
        const filtered = data.filter(champ => 
          champ.name && champ.alias && champ.id > 0 &&
          !champ.name.toLowerCase().includes('bot')
        ).sort((a, b) => a.name.localeCompare(b.name));
        this.championsSubject.next(filtered);
      });
  }

  private loadItems(): void {
    this.http.get<Item[]>('https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/items.json')
      .subscribe(data => {
        const seenIds = new Set<number>();
        const filtered = data.filter(item => {
          if (seenIds.has(item.id) || !item.name || !item.displayInItemSets || !item.inStore || item.id < 1000) {
            return false;
          }
          seenIds.add(item.id);
          return true;
        }).sort((a, b) => a.name.localeCompare(b.name));
        this.itemsSubject.next(filtered);
      });
  }

  private loadSummonerSpells(): void {
    this.http.get<SummonerSpell[]>('https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/summoner-spells.json')
      .subscribe(data => {
        const filtered = data.filter(spell => 
          spell.name && 
          spell.gameModes.includes('CLASSIC') &&
          spell.id !== 54 && spell.id !== 55 
        ).sort((a, b) => a.name.localeCompare(b.name));
        this.spellsSubject.next(filtered);
      });
  }

  // Helper methods
  getChampions(): Champion[] {
    return this.championsSubject.value;
  }

  getItems(): Item[] {
    return this.itemsSubject.value;
  }

  getSpells(): SummonerSpell[] {
    return this.spellsSubject.value;
  }

  getItemById(id: number): Item | undefined {
    return this.itemsSubject.value.find(item => item.id === id);
  }

  getSpellByName(name: string): SummonerSpell | undefined {
    return this.spellsSubject.value.find(spell => spell.name === name);
  }

  getChampionByAlias(alias: string): Champion | undefined {
    return this.championsSubject.value.find(champ => champ.alias === alias);
  }

  // Rune helper methods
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
}