import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { GamesPage } from './games.page';
import { GameDetailPage } from './game-detail.page';

const routes: Routes = [
  { path: '', component: GamesPage },
  { path: 'game/:id', component: GameDetailPage }
];

@NgModule({
  declarations: [GamesPage, GameDetailPage],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild(routes)
  ]
})
export class GamesModule {}
