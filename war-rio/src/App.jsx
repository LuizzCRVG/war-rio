// src/App.jsx
import { Client } from 'boardgame.io/react';
import { WarRio } from './Game';
import { WarBoard } from './Board';

// O Client abstrai todo o gerenciamento de estado e turnos
const App = Client({
  game: WarRio,
  board: WarBoard,
  numPlayers: 4,
});

export default App;