import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  username: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(private router: Router) {}

  onSubmit() {
    // Credenciales de ejemplo (en un proyecto real, esto vendría de un backend)
    const validCredentials = {
      username: 'pokemon',
      password: 'pokedex123'
    };

    if (this.username === validCredentials.username && this.password === validCredentials.password) {
      // Guardar en localStorage
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('username', this.username);
      
      // Redirigir al home
      this.router.navigate(['/home']);
    } else {
      this.errorMessage = 'Credenciales incorrectas. Usuario: pokemon, Contraseña: pokedex123';
    }
  }
}
