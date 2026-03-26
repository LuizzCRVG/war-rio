// src/Game.js
import { INVALID_MOVE } from 'boardgame.io/core';

const connections = {
  // Histórico
  'N01_Centro': ['N02_Lapa', 'N03_Saude', 'N05_GloriaBotafogo'], 
  'N02_Lapa': ['N01_Centro', 'N03_Saude', 'N04_RioComprido', 'N05_GloriaBotafogo'], 
  'N03_Saude': ['N01_Centro', 'N02_Lapa', 'N10_SaoCristovao'],
  'N04_RioComprido': ['N02_Lapa', 'N09_GrandeTijuca'],
  // Zona Sul
  'N05_GloriaBotafogo': ['N01_Centro', 'N02_Lpa', 'N06_Copacabana'], 
  'N06_Copacabana': ['N05_GloriaBotafogo', 'N07_IpanemaLeblon'], 
  'N07_IpanemaLeblon': ['N06_Copacabana', 'N08_RocinhaGavea'], 
  'N08_RocinhaGavea': ['N07_IpanemaLeblon', 'N16_BarraTijuca'],
  // Zona Norte
  'N09_GrandeTijuca': ['N04_RioComprido', 'N12_GrandeMeier', 'N10_SaoCristovao'],
  'N10_SaoCristovao': ['N03_Saude', 'N09_GrandeTijuca', 'N11_ComplexoAlemao'],
  'N11_ComplexoAlemao': ['N10_SaoCristovao', 'N13_Madureira', 'N14_Pavuna', 'N15_IlhaGovernador'],
  'N12_GrandeMeier': ['N09_GrandeTijuca', 'N13_Madureira'],
  'N13_Madureira': ['N12_GrandeMeier', 'N11_ComplexoAlemao', 'N14_Pavuna', 'N17_Jacarepagua'],
  'N14_Pavuna': ['N11_ComplexoAlemao', 'N13_Madureira'],
  'N15_IlhaGovernador': ['N11_ComplexoAlemao'],
  // Zona Oeste
  'N16_BarraTijuca': ['N08_RocinhaGavea', 'N17_Jacarepagua', 'N21_Guaratiba'],
  'N17_Jacarepagua': ['N16_BarraTijuca', 'N18_Bangu', 'N13_Madureira'],
  'N18_Bangu': ['N17_Jacarepagua', 'N19_CampoGrande'],
  'N19_CampoGrande': ['N18_Bangu', 'N20_SantaCruz', 'N21_Guaratiba'],
  'N20_SantaCruz': ['N19_CampoGrande', 'N21_Guaratiba'],
  'N21_Guaratiba': ['N16_BarraTijuca', 'N19_CampoGrande', 'N20_SantaCruz'],
};

export const WarRio = {
  name: 'war-metropole-fluminense',
  
  setup: () => ({
    territories: {
      'N01_Centro': { owner: '0', armies: 3 }, 'N02_Lapa': { owner: '1', armies: 3 }, 'N03_Saude': { owner: '3', armies: 3 }, 'N04_RioComprido': { owner: '1', armies: 3 }, 'N05_GloriaBotafogo': { owner: '1', armies: 3 }, 'N06_Copacabana': { owner: '0', armies: 3 }, 'N07_IpanemaLeblon': { owner: '1', armies: 3 }, 'N08_RocinhaGavea': { owner: '0', armies: 3 },
      'N09_GrandeTijuca': { owner: '2', armies: 3 }, 'N10_SaoCristovao': { owner: '3', armies: 3 }, 'N11_ComplexoAlemao': { owner: '2', armies: 3 }, 'N12_GrandeMeier': { owner: '3', armies: 3 }, 'N13_Madureira': { owner: '2', armies: 3 }, 'N14_Pavuna': { owner: '3', armies: 3 }, 'N15_IlhaGovernador': { owner: '2', armies: 3 },
      'N16_BarraTijuca': { owner: '3', armies: 3 }, 'N17_Jacarepagua': { owner: '0', armies: 3 }, 'N18_Bangu': { owner: '1', armies: 3 }, 'N19_CampoGrande': { owner: '0', armies: 3 }, 'N20_SantaCruz': { owner: '3', armies: 3 }, 'N21_Guaratiba': { owner: '2', armies: 3 },
    },
    connections, 
    continents: {
      'Historico': { name: 'Núcleo Histórico', territories: ['N01_Centro', 'N02_Lapa', 'N03_Saude', 'N04_RioComprido'], bonus: 2 },
      'ZonaSul': { name: 'Zona Sul', territories: ['N05_GloriaBotafogo', 'N06_Copacabana', 'N07_IpanemaLeblon', 'N08_RocinhaGavea'], bonus: 2 },
      'ZonaNorte': { name: 'Zona Norte', territories: ['N09_GrandeTijuca', 'N10_SaoCristovao', 'N11_ComplexoAlemao', 'N12_GrandeMeier', 'N13_Madureira', 'N14_Pavuna', 'N15_IlhaGovernador'], bonus: 5 },
      'ZonaOeste': { name: 'Zona Oeste', territories: ['N16_BarraTijuca', 'N17_Jacarepagua', 'N18_Bangu', 'N19_CampoGrande', 'N20_SantaCruz', 'N21_Guaratiba'], bonus: 3 }
    },
    deck: [
      { id: 'N01_Centro', shape: 'Triângulo' }, { id: 'N02_Lapa', shape: 'Quadrado' }, { id: 'N03_Saude', shape: 'Círculo' }, { id: 'N04_RioComprido', shape: 'Triângulo' }, { id: 'N05_GloriaBotafogo', shape: 'Quadrado' }, { id: 'N06_Copacabana', shape: 'Círculo' }, { id: 'N07_IpanemaLeblon', shape: 'Triângulo' }, { id: 'N08_RocinhaGavea', shape: 'Quadrado' },
      { id: 'N09_GrandeTijuca', shape: 'Círculo' }, { id: 'N10_SaoCristovao', shape: 'Triângulo' }, { id: 'N11_ComplexoAlemao', shape: 'Quadrado' }, { id: 'N12_GrandeMeier', shape: 'Círculo' }, { id: 'N13_Madureira', shape: 'Triângulo' }, { id: 'N14_Pavuna', shape: 'Quadrado' }, { id: 'N15_IlhaGovernador', shape: 'Círculo' },
      { id: 'N16_BarraTijuca', shape: 'Triângulo' }, { id: 'N17_Jacarepagua', shape: 'Quadrado' }, { id: 'N18_Bangu', shape: 'Círculo' }, { id: 'N19_CampoGrande', shape: 'Triângulo' }, { id: 'N20_SantaCruz', shape: 'Quadrado' }, { id: 'N21_Guaratiba', shape: 'Círculo' },
      { id: 'Coringa', shape: 'Coringa' }, { id: 'Coringa2', shape: 'Coringa' }
    ],
    players: {
      '0': { faction: 'CV', color: '#ff3333', cards: [], conqueredThisTurn: false, eliminated: false, objective: null },   
      '1': { faction: 'TCP', color: '#33cc33', cards: [], conqueredThisTurn: false, eliminated: false, objective: null },
      '2': { faction: 'ADA', color: '#ffcc00', cards: [], conqueredThisTurn: false, eliminated: false, objective: null },
      '3': { faction: 'Milícia', color: '#3366ff', cards: [], conqueredThisTurn: false, eliminated: false, objective: null }
    },
    objectives: [
        {id: 'OB_01', type: 'continent', continent: 'Historico'}, {id: 'OB_02', type: 'continent', continent: 'ZonaSul'},
        {id: 'OB_ZN', type: 'continent', continent: 'ZonaNorte'}, {id: 'OB_ZO', type: 'continent', continent: 'ZonaOeste'},
        {id: 'OB_D_0', type: 'destroy', target: '0'}, {id: 'OB_D_1', type: 'destroy', target: '1'},
        {id: 'OB_D_2', type: 'destroy', target: '2'}, {id: 'OB_D_3', type: 'destroy', target: '3'}
    ],
    troopsToPlace: 0, 
    tradeCount: 0, 
    lastCombat: null 
  }),

  turn: {
    onBegin: ({ G, ctx, random }) => {
      if (!G.players['0'].objective) {
        const playerIDs = Object.keys(G.players);
        let objectives = random.Shuffle(G.objectives);
        
        let assignments = {};
        let valid = false;
        while(!valid) {
          objectives = random.Shuffle(objectives);
          valid = true;
          assignments = {};
          for(let i=0; i<playerIDs.length; i++) {
            const pId = playerIDs[i];
            const obj = objectives[i];
            if(obj.type === 'destroy' && obj.target === pId) {
              valid = false;
              break;
            }
            assignments[pId] = obj;
          }
        }
        
        playerIDs.forEach(pId => {
          G.players[pId].objective = assignments[pId];
        });
      }

      const ownedTerritories = Object.values(G.territories).filter(t => t.owner === ctx.currentPlayer).length;
      if (ownedTerritories === 0) {
        G.players[ctx.currentPlayer].eliminated = true;
        G.troopsToPlace = 0; 
        return; 
      }
      G.troopsToPlace = Math.max(3, Math.floor(ownedTerritories / 2));
      Object.values(G.continents).forEach(continent => {
        const ownsAll = continent.territories.every(tId => G.territories[tId].owner === ctx.currentPlayer);
        if (ownsAll) G.troopsToPlace += continent.bonus;
      });
    },
    onEnd: ({ G, ctx, random }) => {
      const player = G.players[ctx.currentPlayer];
      if (player.conqueredThisTurn && G.deck.length > 0) {
        G.deck = random.Shuffle(G.deck);
        const drawnCard = G.deck.pop();
        player.cards.push(drawnCard);
      }
      player.conqueredThisTurn = false;
      G.lastCombat = null; 
    },
    activePlayers: { currentPlayer: 'reinforcement' },
    
    stages: {
      reinforcement: {
        moves: {
          placeArmy: ({ G, ctx }, territoryId) => {
            if (G.territories[territoryId].owner !== ctx.currentPlayer) return INVALID_MOVE;
            if (G.troopsToPlace <= 0) return INVALID_MOVE;
            G.territories[territoryId].armies += 1;
            G.troopsToPlace -= 1; 
          },
          exchangeCards: ({ G, ctx }, cardIndices) => {
            const player = G.players[ctx.currentPlayer];
            if (cardIndices.length !== 3) return INVALID_MOVE;
            const cardsToTrade = cardIndices.map(index => player.cards[index]);
            const shapes = cardsToTrade.map(c => c.shape);
            const hasCoringa = shapes.includes('Coringa');
            const uniqueShapes = new Set(shapes.filter(s => s !== 'Coringa')).size;
            if (!(hasCoringa || uniqueShapes === 1 || uniqueShapes === 3)) return INVALID_MOVE; 

            const tradeValues = [4, 6, 8, 10, 12, 15];
            let armiesReceived = G.tradeCount < 6 ? tradeValues[G.tradeCount] : 15 + ((G.tradeCount - 5) * 5);

            cardsToTrade.forEach(card => {
              if (card.id !== 'Coringa' && G.territories[card.id]?.owner === ctx.currentPlayer) G.territories[card.id].armies += 2;
            });
            G.troopsToPlace += armiesReceived;
            G.tradeCount += 1;
            player.cards = player.cards.filter((_, index) => !cardIndices.includes(index));
          }
        }
      },
      attack: {
        moves: {
          // O ATAQUE CLÁSSICO (1 Rolagem)
          declareAttack: ({ G, ctx, random }, sourceId, targetId) => {
            const source = G.territories[sourceId];
            const target = G.territories[targetId];

            if (source.owner !== ctx.currentPlayer || source.armies < 2 || target.owner === ctx.currentPlayer || !G.connections[sourceId].includes(targetId)) return INVALID_MOVE;

            const attackDiceCount = Math.min(3, source.armies - 1);
            const defenseDiceCount = Math.min(3, target.armies);

            let attackRolls = []; for(let i=0; i<attackDiceCount; i++) attackRolls.push(random.D6()); attackRolls.sort((a,b)=>b-a);
            let defenseRolls = []; for(let i=0; i<defenseDiceCount; i++) defenseRolls.push(random.D6()); defenseRolls.sort((a,b)=>b-a);

            let attackerLosses = 0; let defenderLosses = 0;
            const comparisons = Math.min(attackDiceCount, defenseDiceCount);
            for (let i = 0; i < comparisons; i++) {
              if (attackRolls[i] > defenseRolls[i]) defenderLosses++; else attackerLosses++; 
            }

            source.armies -= attackerLosses;
            target.armies -= defenderLosses;

            let conquered = false;
            if (target.armies <= 0) { 
              conquered = true; target.owner = ctx.currentPlayer;
              target.armies = attackDiceCount; source.armies -= attackDiceCount;
              G.players[ctx.currentPlayer].conqueredThisTurn = true;
            }

            G.lastCombat = { type: 'CLASSIC', sourceId, targetId, attackRolls, defenseRolls, attackerLosses, defenderLosses, conquered };
          },

          // NOVA JOGADA: O ATAQUE BLITZ (Até a morte)
          blitzAttack: ({ G, ctx, random }, sourceId, targetId) => {
            const source = G.territories[sourceId];
            const target = G.territories[targetId];

            if (source.owner !== ctx.currentPlayer || source.armies < 2 || target.owner === ctx.currentPlayer || !G.connections[sourceId].includes(targetId)) return INVALID_MOVE;

            let totalAttackerLosses = 0;
            let totalDefenderLosses = 0;
            let rounds = 0;

            // O Loop Computacional Oculto (Roda até alguém zerar)
            while (source.armies > 1 && target.armies > 0) {
              rounds++;
              const attackDiceCount = Math.min(3, source.armies - 1);
              const defenseDiceCount = Math.min(3, target.armies);

              let attackRolls = []; for(let i=0; i<attackDiceCount; i++) attackRolls.push(random.D6()); attackRolls.sort((a,b)=>b-a);
              let defenseRolls = []; for(let i=0; i<defenseDiceCount; i++) defenseRolls.push(random.D6()); defenseRolls.sort((a,b)=>b-a);

              const comparisons = Math.min(attackDiceCount, defenseDiceCount);
              for (let i = 0; i < comparisons; i++) {
                if (attackRolls[i] > defenseRolls[i]) {
                  target.armies--; totalDefenderLosses++;
                } else {
                  source.armies--; totalAttackerLosses++;
                }
              }
            }

            let conquered = false;
            if (target.armies === 0) {
              conquered = true; target.owner = ctx.currentPlayer;
              target.armies = 1; // Ocupação mínima
              source.armies -= 1;
              G.players[ctx.currentPlayer].conqueredThisTurn = true;
            }

            G.lastCombat = { type: 'BLITZ', sourceId, targetId, rounds, attackerLosses: totalAttackerLosses, defenderLosses: totalDefenderLosses, conquered };
          }
        }
      },
      maneuver: {
        moves: {
          moveArmy: ({ G, ctx }, sourceId, targetId) => {
            if (G.territories[sourceId].owner !== ctx.currentPlayer || G.territories[targetId].owner !== ctx.currentPlayer || G.territories[sourceId].armies < 2 || !G.connections[sourceId].includes(targetId)) return INVALID_MOVE;
            G.territories[sourceId].armies -= 1; G.territories[targetId].armies += 1;
          }
        }
      }
    }
  },
  endIf: ({ G, ctx }) => {
    const playerId = ctx.currentPlayer;
    const objective = G.players[playerId]?.objective;
    if (!objective) return null;
    let conditionMet = false;
    if (objective.type === 'continent') {
      const continent = G.continents[objective.continent];
      if (continent) {
        conditionMet = continent.territories.every(tId => G.territories[tId]?.owner === playerId);
      }
    } else if (objective.type === 'destroy') {
      const targetPlayer = G.players[objective.target];
      if (targetPlayer?.eliminated) {
        // Objective Fallback: conquer 6 territories
        const ownedCount = Object.values(G.territories).filter(t => t.owner === playerId).length;
        if (ownedCount >= 6) {
          conditionMet = true;
        }
      } else {
        return null;
      }
    }
    if (conditionMet) {
      return { winner: playerId };
    }
    return null;
  }
};
