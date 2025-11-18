import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { PokemonService, Pokemon, PokemonType } from '../../services/pokemon.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  pokemonList: Pokemon[] = [];
  filteredPokemonList: Pokemon[] = [];
  selectedPokemon: Pokemon | null = null;

  pokemonTypes: PokemonType[] = [];
  selectedType: string = '';
  searchName: string = '';

  loading = false;
  errorMessage = '';
  showSearchModal = false;
  showTypeModal = false;
  showExpandedDetails = false;

  // Control de paginación
  private limit = 30;
  private offset = 0;

  constructor(
    private pokemonService: PokemonService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadPokemon();
    this.loadTypes();
  }

  logout(): void {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('username');
    this.router.navigate(['/login']);
  }

  // 🔹 Cargar lista inicial
  loadPokemon(): void {
    this.loading = true;
    this.pokemonList = [];
    this.filteredPokemonList = [];

    const ids = Array.from({ length: this.limit }, (_, i) => i + 1 + this.offset);

    this.pokemonService.getPokemonBatch(ids).subscribe({
      next: (pokemons) => {
        this.pokemonList = pokemons.sort((a, b) => a.id - b.id);
        this.filteredPokemonList = [...this.pokemonList];
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Error cargando la lista de Pokémon';
        this.loading = false;
      }
    });
  }

  // 🔹 Cargar tipos
  loadTypes(): void {
    this.pokemonService.getPokemonTypes().subscribe({
      next: (res) => {
        this.pokemonTypes = res.results;
      },
      error: () => {
        this.errorMessage = 'Error cargando tipos';
      }
    });
  }

  // 🔹 Seleccionar Pokémon de la lista
  selectPokemon(pokemon: Pokemon): void {
    this.selectedPokemon = pokemon;
    this.errorMessage = '';
  }

  // 🔹 Expandir/cerrar detalles
  toggleExpandedDetails(): void {
    this.showExpandedDetails = !this.showExpandedDetails;
  }

  // 🔹 Pokémon aleatorio
  loadRandomPokemon(): void {
    this.loading = true;
    this.errorMessage = '';

    this.pokemonService.getRandomPokemon().subscribe({
      next: (pokemon) => {
        this.selectedPokemon = pokemon;
        this.filteredPokemonList = [pokemon];
        this.errorMessage = '';
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Error al cargar Pokémon aleatorio';
        this.loading = false;
      }
    });
  }

  showSearch() {
    this.showSearchModal = true;
    this.searchName = '';
    this.errorMessage = '';
  }

  closeSearch() {
    this.showSearchModal = false;
    this.searchName = '';
    this.errorMessage = '';
  }

  // 🔹 Buscar Pokémon por nombre
  searchPokemon(): void {
    if (!this.searchName.trim()) return;
    this.loading = true;
    this.errorMessage = '';

    this.pokemonService.getPokemonByName(this.searchName.toLowerCase()).subscribe({
      next: (pokemon) => {
        this.selectedPokemon = pokemon;
        this.filteredPokemonList = [pokemon];
        this.errorMessage = '';
        this.loading = false;
        this.closeSearch();
      },
      error: () => {
        this.errorMessage = 'Pokémon no encontrado';
        this.loading = false;
      }
    });
  }

  // 🔹 Filtrar por tipo
  filterByType(): void {
    if (!this.selectedType) {
      this.filteredPokemonList = [...this.pokemonList];
      this.closeTypeSearch();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.pokemonService.getPokemonByType(this.selectedType).subscribe({
      next: (res) => {
        const typePokemons = res.pokemon
          .slice(0, 30)
          .map((p: any) => p.pokemon.name);

        const requests = typePokemons.map((name: string) =>
          this.pokemonService.getPokemonByName(name)
        );

        let results: Pokemon[] = [];
        requests.forEach((req: Observable<Pokemon>, index: number) => {
          req.subscribe({
            next: (pokemon: Pokemon) => {
              results.push(pokemon);
              if (results.length === requests.length) {
                this.filteredPokemonList = results.sort((a, b) => a.id - b.id);
                this.errorMessage = `Se encontraron ${results.length} Pokémon de tipo ${this.selectedType}`;
                this.loading = false;
                this.closeTypeSearch();
              }
            },
            error: () => {
              this.errorMessage = 'Error filtrando Pokémon';
              this.loading = false;
            }
          });
        });
      },
      error: () => {
        this.errorMessage = 'Error obteniendo lista de tipos';
        this.loading = false;
      }
    });
  }

  // 🔹 Modales
  showTypeSearch(): void {
    this.showTypeModal = true;
  }

  closeTypeSearch(): void {
    this.showTypeModal = false;
    this.selectedType = '';
  }

  // 🔹 Colores por tipo
  getTypeColor(type: string): string {
    const colors: any = {
      fire: '#EE8130',
      water: '#6390F0',
      grass: '#7AC74C',
      electric: '#F7D02C',
      ice: '#96D9D6',
      fighting: '#C22E28',
      poison: '#A33EA1',
      ground: '#E2BF65',
      flying: '#A98FF3',
      psychic: '#F95587',
      bug: '#A6B91A',
      rock: '#B6A136',
      ghost: '#735797',
      dragon: '#6F35FC',
      dark: '#705746',
      steel: '#B7B7CE',
      fairy: '#D685AD',
      normal: '#A8A77A'
    };
    return colors[type] || '#777';
  }

  // 🔹 Descripción Pokémon (ejemplo básico)
  getPokemonDescription(pokemon: Pokemon): string {
    return `Este es ${pokemon.name} (#${pokemon.id}), un Pokémon de tipo ${pokemon.types.map(t => t.type.name).join(', ')}.`;
  }

  // 🔹 Cargar más Pokémon
  loadMorePokemon(): void {
    this.offset += this.limit;
    this.loadPokemon();
  }

  // 🔹 Mostrar menos Pokémon
  loadLessPokemon(): void {
    if (this.offset >= this.limit) {
      this.offset -= this.limit;
      this.loadPokemon();
    }
  }

  // 🔹 Limpiar página
  clearPage(): void {
    this.selectedPokemon = null;
    this.filteredPokemonList = [...this.pokemonList];
    this.errorMessage = '';
    this.searchName = '';
    this.selectedType = '';
  }

  // 🔹 Ir al inicio
  goToHome(): void {
    this.offset = 0;
    this.loadPokemon();
    this.clearPage();
  }
}
