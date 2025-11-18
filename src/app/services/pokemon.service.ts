import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Pokemon {
  id: number;
  name: string;
  sprites: {
    front_default: string;
    other: {
      'official-artwork': {
        front_default: string;
      };
    };
  };
  types: Array<{
    type: {
      name: string;
    };
  }>;
  height: number;
  weight: number;
  abilities: Array<{
    ability: {
      name: string;
    };
  }>;
}

export interface PokemonType {
  name: string;
  url: string;
}

export interface PokemonTypesResponse {
  count: number;
  results: PokemonType[];
}

@Injectable({
  providedIn: 'root'
})
export class PokemonService {
  private baseUrl = 'https://pokeapi.co/api/v2';

  constructor(private http: HttpClient) { }

  // Obtener un Pokémon aleatorio (1-151)
  getRandomPokemon(): Observable<Pokemon> {
    const randomId = Math.floor(Math.random() * 151) + 1;
    return this.http.get<Pokemon>(`${this.baseUrl}/pokemon/${randomId}`);
  }

  // Obtener todos los tipos de Pokémon
  getPokemonTypes(): Observable<PokemonTypesResponse> {
    return this.http.get<PokemonTypesResponse>(`${this.baseUrl}/type/`);
  }

  // Buscar Pokémon por nombre
  getPokemonByName(name: string): Observable<Pokemon> {
    return this.http.get<Pokemon>(`${this.baseUrl}/pokemon/${name.toLowerCase()}`);
  }

  // Obtener Pokémon por ID
  getPokemonById(id: number): Observable<Pokemon> {
    return this.http.get<Pokemon>(`${this.baseUrl}/pokemon/${id}`);
  }

  // Obtener múltiples Pokémon por IDs
  getPokemonBatch(ids: number[]): Observable<Pokemon[]> {
    const requests = ids.map(id => this.getPokemonById(id));
    return new Observable(observer => {
      let completed = 0;
      const results: Pokemon[] = [];
      
      requests.forEach((request, index) => {
        request.subscribe({
          next: (pokemon) => {
            results[index] = pokemon;
            completed++;
            if (completed === requests.length) {
              observer.next(results.filter(p => p !== null));
              observer.complete();
            }
          },
          error: (error) => {
            console.error(`Error loading Pokemon ${ids[index]}:`, error);
            completed++;
            if (completed === requests.length) {
              observer.next(results.filter(p => p !== null));
              observer.complete();
            }
          }
        });
      });
    });
  }

  // Obtener Pokémon por tipo
  getPokemonByType(type: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/type/${type}`);
  }
}
