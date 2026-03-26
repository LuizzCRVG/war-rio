// src/Board.jsx
import React, { useState } from 'react';

export function WarBoard({ G, ctx, moves, events }) {
  const currentPlayer = G.players[ctx.currentPlayer];
  const [selectedTerritory, setSelectedTerritory] = useState(null);
  const [targetTerritory, setTargetTerritory] = useState(null); 
  const [selectedCards, setSelectedCards] = useState([]);
  
  const getObjectiveDesc = (obj) => {
    if (!obj) return 'A sortear missão...';
    if (obj.type === 'continent') return `Conquistar o continente ${G.continents[obj.continent].name}.`;
    if (obj.type === 'destroy') return `Destruir totalmente as forças do ${G.players[obj.target].faction}.`;
    if (obj.type === 'territories') return `MUTAÇÃO TÁTICA: Conquistar ${obj.count} territórios quaisquer.`;
    return 'Objetivo desconhecido.';
  };
  
  const currentStage = ctx.activePlayers?.[ctx.currentPlayer] || 'reinforcement';
  const stageNames = { reinforcement: "Recebimento de Tropas", attack: "Fase de Ataque", maneuver: "Remanejamento" };

  // ALGORITMO VISUAL: Descobre até onde as tropas podem ir na fase de remanejamento
  const getReachableTerritories = (sourceId) => {
    if (!sourceId || G.territories[sourceId].owner !== ctx.currentPlayer) return [];
    
    const visited = new Set();
    const queue = [sourceId];
    visited.add(sourceId);
    
    while (queue.length > 0) {
      const current = queue.shift();
      const neighbors = G.connections[current] || [];
      
      for (const neighbor of neighbors) {
        if (G.territories[neighbor].owner === ctx.currentPlayer && !visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
    return Array.from(visited);
  };

  const reachableNetwork = (currentStage === 'maneuver' && selectedTerritory) 
    ? getReachableTerritories(selectedTerritory) 
    : [];

  const handleTerritoryClick = (id) => {
    if (currentPlayer.eliminated) return;

    if (currentStage === 'reinforcement') {
      moves.placeArmy(id);
    } 
    else if (currentStage === 'attack' || currentStage === 'maneuver') {
      if (!selectedTerritory) {
        if (G.territories[id].owner !== ctx.currentPlayer) {
          alert("Selecione um território SEU para iniciar a ação."); return;
        }
        setSelectedTerritory(id);
      } 
      else if (selectedTerritory === id) {
        setSelectedTerritory(null);
        setTargetTerritory(null);
      }
      else {
        if (currentStage === 'maneuver') {
          moves.moveArmy(selectedTerritory, id);
          setSelectedTerritory(null);
        } 
        else if (currentStage === 'attack') {
          setTargetTerritory(id);
        }
      }
    }
  };

  const executeAttack = (type) => {
    if (type === 'CLASSIC') moves.declareAttack(selectedTerritory, targetTerritory);
    if (type === 'BLITZ') moves.blitzAttack(selectedTerritory, targetTerritory);
    setSelectedTerritory(null);
    setTargetTerritory(null);
  };

  const handleCardClick = (index) => {
    if (currentStage !== 'reinforcement') return; 
    if (selectedCards.includes(index)) setSelectedCards(selectedCards.filter(i => i !== index));
    else if (selectedCards.length < 3) setSelectedCards([...selectedCards, index]);
  };

  const handleNextStep = () => {
    if (currentStage === 'reinforcement' && G.troopsToPlace > 0) return alert(`Posicione as ${G.troopsToPlace} tropas!`);
    if (currentStage === 'reinforcement' && currentPlayer.cards.length >= 5) return alert("Troca Obrigatória Exigida!");

    setSelectedTerritory(null); setTargetTerritory(null); setSelectedCards([]);
    
    // SE ESTIVER NA FASE ZERO, SÓ PODE PASSAR A VEZ!
    if (ctx.phase === 'initialDraft') {
      events.endTurn();
      return;
    }

    // SE FOR A GUERRA NORMAL, SEGUE O FLUXO:
    if (currentStage === 'reinforcement') events.setStage('attack');
    else if (currentStage === 'attack') events.setStage('maneuver');
    else if (currentStage === 'maneuver') events.endTurn();
  };
  const isNextButtonDisabled = (currentStage === 'reinforcement' && G.troopsToPlace > 0) || (currentStage === 'reinforcement' && currentPlayer.cards.length >= 5);
  const shapeIcons = { 'Triângulo': '▲', 'Quadrado': '■', 'Círculo': '●', 'Coringa': '★' };

  return ctx.gameover ? (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.95)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white', zIndex: 10000, fontFamily: 'monospace', textAlign: 'center', padding: '20px' }}>
        <h1 style={{ fontSize: '3em', color: G.players[ctx.gameover.winner].color }}>🏆 VITÓRIA! 🏆</h1>
        <h2 style={{ fontSize: '2em', margin: '20px 0' }}>{G.players[ctx.gameover.winner].faction} dominou o Rio de Janeiro!</h2>
        <p style={{ fontSize: '1.5em' }}>Missão cumprida: <span style={{color: '#ffdd55'}}>{getObjectiveDesc(G.players[ctx.gameover.winner].objective)}</span></p>
      </div>
    ) : (
      <div style={{ padding: '20px', backgroundColor: '#1a1a1a', color: '#eaeaea', minHeight: '100vh', fontFamily: 'monospace' }}>
        <h1>WAR: Metrópole Fluminense</h1>
        {currentPlayer.eliminated ? (
          <div style={{ backgroundColor: '#8b0000', padding: '40px', borderRadius: '8px', textAlign: 'center', marginBottom: '20px' }}>
            <h2>☠️ FACÇÃO ERRADICADA ☠️</h2>
            <button onClick={() => events.endTurn()} style={{ marginTop: '20px', padding: '15px 30px', cursor: 'pointer', border: 'none', fontWeight: 'bold' }}>Pular Turno</button>
          </div>
        ) : (
          <div style={{ marginBottom: '20px', padding: '15px', border: `2px solid ${currentPlayer.color}`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px' }}>
            
            <div style={{ flex: '1', minWidth: '250px' }}>
              <h2>Painel Tático</h2>
              <p>Comandante: <strong style={{color: currentPlayer.color}}>{currentPlayer.faction}</strong> | Fase: <strong style={{color: '#ffdd55'}}>{ctx.phase === 'initialDraft' ? 'PREPARAÇÃO (Fase Zero)' : stageNames[currentStage]}</strong></p>
              <p>Missão Secreta: <strong style={{color: '#ffaa00'}}>{getObjectiveDesc(currentPlayer.objective)}</strong></p>
              {currentStage === 'reinforcement' && <p>Reforços: <strong>🪖 {G.troopsToPlace}</strong></p>}
              {selectedTerritory && <p>Origem: <span style={{color: '#5bc0de'}}>{selectedTerritory}</span></p>}
              
              {targetTerritory && currentStage === 'attack' && (
                <div style={{ marginTop: '15px', padding: '15px', backgroundColor: '#333', border: '1px solid #ff4444', borderRadius: '5px' }}>
                  <p style={{ margin: '0 0 10px 0' }}>Alvo Travado: <strong>{targetTerritory}</strong></p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => executeAttack('CLASSIC')} style={{ padding: '10px', backgroundColor: '#5bc0de', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                      🎲 Ataque Clássico
                    </button>
                    <button onClick={() => executeAttack('BLITZ')} style={{ padding: '10px', backgroundColor: '#d9534f', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                      ⚡ Engajamento Blitz
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div style={{ backgroundColor: '#222', padding: '15px', borderRadius: '5px', minWidth: '220px', flex: '1' }}>
              <h3 style={{ margin: '0 0 10px 0', borderBottom: '1px solid #555', paddingBottom: '5px', fontSize: '16px' }}>Domínio Continental</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {Object.entries(G.continents).map(([key, cont]) => {
                  const owned = cont.territories.filter(t => G.territories[t].owner === ctx.currentPlayer).length;
                  const total = cont.territories.length;
                  const percentage = (owned / total) * 100;
                  const isDominated = owned === total;

                  return (
                    <div key={key}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '2px' }}>
                        <span style={{ color: isDominated ? '#ffdd55' : '#ccc', fontWeight: isDominated ? 'bold' : 'normal' }}>
                          {cont.name} {isDominated && `(+${cont.bonus} 🪖)`}
                        </span>
                        <span style={{ color: '#888' }}>{owned}/{total}</span>
                      </div>
                      <div style={{ width: '100%', backgroundColor: '#111', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${percentage}%`, backgroundColor: isDominated ? '#ffdd55' : currentPlayer.color, height: '100%', transition: 'width 0.3s' }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ backgroundColor: '#2a2a2a', padding: '15px', borderRadius: '5px', minWidth: '200px' }}>
              <h3 style={{ margin: '0 0 10px 0' }}>Inventário</h3>
              <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '10px' }}>
                {currentPlayer.cards.map((card, idx) => (
                  <div key={idx} onClick={() => handleCardClick(idx)} style={{ border: selectedCards.includes(idx) ? '2px solid #5bc0de' : '1px solid #888', borderRadius: '5px', padding: '8px', cursor: 'pointer' }}>
                    <div style={{ color: '#ffdd55', textAlign: 'center' }}>{shapeIcons[card.shape]}</div>
                  </div>
                ))}
              </div>
              {currentStage === 'reinforcement' && (
                <button onClick={() => { moves.exchangeCards(selectedCards); setSelectedCards([]); }} disabled={selectedCards.length !== 3} style={{ width: '100%', padding: '5px', cursor: selectedCards.length === 3 ? 'pointer' : 'not-allowed' }}>Trocar</button>
              )}
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(selectedTerritory || targetTerritory) && (
                 <button onClick={() => { setSelectedTerritory(null); setTargetTerritory(null); }} style={{ padding: '10px 20px', cursor: 'pointer', backgroundColor: '#555', color: 'white', border: 'none' }}>Cancelar</button>
              )}
              <button onClick={handleNextStep} disabled={isNextButtonDisabled} style={{ padding: '10px 20px', cursor: isNextButtonDisabled ? 'not-allowed' : 'pointer', backgroundColor: currentStage === 'maneuver' ? '#d9534f' : '#5bc0de', color: currentStage === 'maneuver' ? 'white' : 'black', border: 'none', fontWeight: 'bold' }}>
                {currentStage === 'maneuver' ? 'Encerrar Turno' : 'Avançar Fase ➔'}
              </button>
            </div>
          </div>
        )}

        {!currentPlayer.eliminated && G.lastCombat && currentStage === 'attack' && (
          <div style={{ backgroundColor: '#333', border: '1px solid #777', padding: '15px', marginBottom: '20px', borderRadius: '5px' }}>
            <h3 style={{ margin: '0 0 10px 0' }}>{G.lastCombat.type === 'BLITZ' ? '⚡ Relatório Pós-Blitz' : '🎲 Relatório Balístico'}</h3>
            <p><strong>{G.lastCombat.sourceId} vs {G.lastCombat.targetId}</strong> {G.lastCombat.type === 'BLITZ' && `(Durou ${G.lastCombat.rounds} rodadas)`}</p>
            <div style={{ display: 'flex', gap: '40px' }}>
              <div><p style={{ color: '#ff5555' }}>Suas Baixas: -{G.lastCombat.attackerLosses}</p></div>
              <div><p style={{ color: '#ffff55' }}>Baixas Inimigas: -{G.lastCombat.defenderLosses}</p></div>
            </div>
            {G.lastCombat.conquered && <p style={{ color: '#55ff55', fontWeight: 'bold' }}>TERRITÓRIO CONQUISTADO!</p>}
          </div>
        )}

        {/* MAPA COM ILUMINAÇÃO INTELIGENTE DE ROTAS DE REMANEJAMENTO */}
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', opacity: currentPlayer.eliminated ? 0.2 : 1, pointerEvents: currentPlayer.eliminated ? 'none' : 'auto' }}>
          {Object.entries(G.territories).map(([id, data]) => {
            const ownerData = G.players[data.owner];
            const isSelected = selectedTerritory === id;
            const isTarget = targetTerritory === id;
            
            // Lógica de iluminação para Ataque (fronteiras diretas) e Remanejamento (caminho seguro)
            let isHighlight = false;
            let highlightColor = '';
            
            if (currentStage === 'attack' && selectedTerritory) {
                isHighlight = G.connections[selectedTerritory]?.includes(id) && ownerData.faction !== currentPlayer.faction;
                highlightColor = '#ffdd55'; // Amarelo para alvos
            } else if (currentStage === 'maneuver' && selectedTerritory) {
                isHighlight = reachableNetwork.includes(id) && id !== selectedTerritory;
                highlightColor = '#5bc0de'; // Azul ciano para rotas logísticas seguras
            }

            const isDimmed = selectedTerritory && !isSelected && !isHighlight && !isTarget;

            return (
              <div key={id} onClick={() => handleTerritoryClick(id)}
                style={{
                  border: `4px solid ${isTarget ? '#ff4444' : isSelected ? '#ffffff' : (isHighlight ? highlightColor : ownerData.color)}`,
                  borderRadius: '8px', padding: '15px', cursor: isDimmed ? 'not-allowed' : 'pointer',
                  backgroundColor: isSelected ? '#444' : isTarget ? '#522' : '#2a2a2a', width: '220px', opacity: isDimmed ? 0.3 : 1,
                  transition: 'all 0.3s ease-in-out', transform: (isSelected || isTarget) ? 'scale(1.05)' : 'scale(1)',
                  boxShadow: isHighlight ? `0 0 15px ${highlightColor}88` : 'none'
                }}
              >
                <h3 style={{ fontSize: '14px', margin: '0 0 10px 0' }}>{id.replace('N', '').replace('_', ' - ')}</h3>
                <p style={{ margin: '0', fontSize: '12px' }}>Facção: <span style={{color: ownerData.color, fontWeight: 'bold'}}>{ownerData.faction}</span></p>
                <p style={{ fontSize: '20px', margin: '10px 0 0 0' }}>🪖 {data.armies}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
}