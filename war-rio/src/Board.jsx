// src/Board.jsx
import React, { useState } from 'react';

export function WarBoard({ G, ctx, moves, events }) {
  const currentPlayer = G.players[ctx.currentPlayer];
  const [selectedTerritory, setSelectedTerritory] = useState(null);
  
  // NOVO: Guarda o alvo para podermos escolher como atacar
  const [targetTerritory, setTargetTerritory] = useState(null); 
  const [selectedCards, setSelectedCards] = useState([]);
  
  const getObjectiveDesc = (obj) => {
    if (!obj) return 'N/A';
    switch(obj.id) {
      case 'OB_01': return 'Conquistar o continente Núcleo Histórico.';
      case 'OB_02': return 'Conquistar o continente Zona Sul.';
      case 'OB_03': return 'Destruir totalmente as forças do TCP (Cor Verde).';
      default: return 'Conquistar 6 territórios aleatórios.';
    }
  };
  
  const currentStage = ctx.activePlayers?.[ctx.currentPlayer] || 'reinforcement';
  const stageNames = { reinforcement: "Recebimento de Tropas", attack: "Fase de Ataque", maneuver: "Remanejamento" };

  const handleTerritoryClick = (id) => {
    if (currentPlayer.eliminated) return;

    if (currentStage === 'reinforcement') {
      moves.placeArmy(id);
    } 
    else if (currentStage === 'attack' || currentStage === 'maneuver') {
      // Se não escolheu a origem ainda
      if (!selectedTerritory) {
        if (G.territories[id].owner !== ctx.currentPlayer) {
          alert("Selecione um território SEU para iniciar a ação."); return;
        }
        setSelectedTerritory(id);
      } 
      // Se já tem origem, mas clicou na própria origem (Cancela)
      else if (selectedTerritory === id) {
        setSelectedTerritory(null);
        setTargetTerritory(null);
      }
      // Se clicou no alvo
      else {
        // Se for remanejamento, vai direto
        if (currentStage === 'maneuver') {
          moves.moveArmy(selectedTerritory, id);
          setSelectedTerritory(null);
        } 
        // Se for ataque, trava no alvo para mostrar os botões de Blitz vs Clássico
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
    if (currentStage === 'reinforcement') events.setStage('attack');
    else if (currentStage === 'attack') events.setStage('maneuver');
    else if (currentStage === 'maneuver') events.endTurn();
  };

  const isNextButtonDisabled = (currentStage === 'reinforcement' && G.troopsToPlace > 0) || (currentStage === 'reinforcement' && currentPlayer.cards.length >= 5);
  const shapeIcons = { 'Triângulo': '▲', 'Quadrado': '■', 'Círculo': '●', 'Coringa': '★' };

  return ctx.gameover ? (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0,0,0,0.95)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        zIndex: 10000,
        fontFamily: 'monospace',
        textAlign: 'center',
        padding: '20px'
      }}>
        <h1 style={{ fontSize: '3em', color: G.players[ctx.gameover.winner].color }}>🏆 VITÓRIA! 🏆</h1>
        <h2 style={{ fontSize: '2em', margin: '20px 0' }}>{G.players[ctx.gameover.winner].faction} dominou o Rio de Janeiro!</h2>
        <p style={{ fontSize: '1.5em' }}>Missão cumprida: {getObjectiveDesc(G.players[ctx.gameover.winner].objective)}</p>
      </div>
    ) : (
      <div style={{ padding: '20px', backgroundColor: '#1a1a1a', color: '#eaeaea', minHeight: '100vh', fontFamily: 'monospace' }}>
        <h1>WAR: Metrópole Fluminense</h1>
        {currentPlayer.eliminated ? (
          <div style={{ backgroundColor: '#8b0000', padding: '40px', borderRadius: '8px', textAlign: 'center', marginBottom: '20px' }}>
            <h2>☠️ FACÇÃO ERRADICADA ☠️</h2>
            <button onClick={() => events.endTurn()} style={{ marginTop: '20px', padding: '15px 30px', cursor: 'pointer' }}>Pular Turno</button>
          </div>
        ) : (
          <div style={{ marginBottom: '20px', padding: '15px', border: `2px solid ${currentPlayer.color}`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2>Painel Tático</h2>
              <p>Comandante: <strong style={{color: currentPlayer.color}}>{currentPlayer.faction}</strong> | Fase: <strong style={{color: '#ffdd55'}}>{stageNames[currentStage]}</strong></p>
              <p>Missão Secreta: <strong style={{color: '#ffaa00'}}>{getObjectiveDesc(currentPlayer.objective)}</strong></p>
              {currentStage === 'reinforcement' && <p>Reforços: <strong>🪖 {G.troopsToPlace}</strong></p>}
              {selectedTerritory && <p>Origem: <span style={{color: '#5bc0de'}}>{selectedTerritory}</span></p>}
              
              {/* NOVO: Menu de Confirmação de Ataque */}
              {targetTerritory && currentStage === 'attack' && (
                <div style={{ marginTop: '15px', padding: '15px', backgroundColor: '#333', border: '1px solid #ff4444', borderRadius: '5px' }}>
                  <p style={{ margin: '0 0 10px 0' }}>Alvo Travado: <strong>{targetTerritory}</strong></p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => executeAttack('CLASSIC')} style={{ padding: '10px', backgroundColor: '#5bc0de', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                      🎲 Ataque Clássico (1 Rodada)
                    </button>
                    <button onClick={() => executeAttack('BLITZ')} style={{ padding: '10px', backgroundColor: '#d9534f', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                      ⚡ Engajamento Blitz (Até a morte)
                    </button>
                  </div>
                </div>
              )}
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
                <button onClick={() => { moves.exchangeCards(selectedCards); setSelectedCards([]); }} disabled={selectedCards.length !== 3} style={{ width: '100%', padding: '5px' }}>Trocar</button>
              )}
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(selectedTerritory || targetTerritory) && (
                 <button onClick={() => { setSelectedTerritory(null); setTargetTerritory(null); }} style={{ padding: '10px 20px', cursor: 'pointer', backgroundColor: '#555', color: 'white', border: 'none' }}>Cancelar</button>
              )}
              <button onClick={handleNextStep} disabled={isNextButtonDisabled} style={{ padding: '10px 20px', cursor: isNextButtonDisabled ? 'not-allowed' : 'pointer', backgroundColor: currentStage === 'maneuver' ? '#d9534f' : '#5bc0de' }}>
                {currentStage === 'maneuver' ? 'Encerrar Turno' : 'Avançar Fase ➔'}
              </button>
            </div>
          </div>
        )}

        {/* PAINEL DE RELATÓRIO DINÂMICO (Mostra Rounds no caso do Blitz) */}
        {!currentPlayer.eliminated && G.lastCombat && currentStage === 'attack' && (
          <div style={{ backgroundColor: '#333', border: '1px solid #777', padding: '15px', marginBottom: '20px', borderRadius: '5px' }}>
            <h3 style={{ margin: '0 0 10px 0' }}>{G.lastCombat.type === 'BLITZ' ? '⚡ Relatório Pós-Blitz' : '🎲 Relatório Balístico'}</h3>
            <p><strong>{G.lastCombat.sourceId} vs {G.lastCombat.targetId}</strong> {G.lastCombat.type === 'BLITZ' && `(Durou ${G.lastCombat.rounds} rodadas)`}</p>
            <div style={{ display: 'flex', gap: '40px' }}>
              <div><p style={{ color: '#ff5555' }}>Suas Baixas: -{G.lastCombat.attackerLosses} tropas</p></div>
              <div><p style={{ color: '#ffff55' }}>Baixas Inimigas: -{G.lastCombat.defenderLosses} tropas</p></div>
            </div>
            {G.lastCombat.conquered && <p style={{ color: '#55ff55', fontWeight: 'bold' }}>TERRITÓRIO CONQUISTADO!</p>}
          </div>
        )}

        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', opacity: currentPlayer.eliminated ? 0.2 : 1, pointerEvents: currentPlayer.eliminated ? 'none' : 'auto' }}>
          {Object.entries(G.territories).map(([id, data]) => {
            const ownerData = G.players[data.owner];
            const isSelected = selectedTerritory === id;
            const isTarget = targetTerritory === id;
            const isAdjacent = selectedTerritory ? G.connections?.[selectedTerritory]?.includes(id) : false;
            const isDimmed = selectedTerritory && !isSelected && !isAdjacent && !isTarget;

            return (
              <div key={id} onClick={() => handleTerritoryClick(id)}
                style={{
                  border: `4px solid ${isTarget ? '#ff4444' : isSelected ? '#ffffff' : (isAdjacent && currentStage !== 'reinforcement' ? '#ffdd55' : ownerData.color)}`,
                  borderRadius: '8px', padding: '20px', cursor: isDimmed ? 'not-allowed' : 'pointer',
                  backgroundColor: isSelected ? '#444' : isTarget ? '#522' : '#2a2a2a', minWidth: '200px', opacity: isDimmed ? 0.3 : 1,
                  transition: 'all 0.3s ease-in-out', transform: (isSelected || isTarget) ? 'scale(1.05)' : 'scale(1)',
                }}
              >
                <h3>{id.replace('N0', '').replace('_', ' ')}</h3>
                <p>Facção: <span style={{color: ownerData.color, fontWeight: 'bold'}}>{ownerData.faction}</span></p>
                <p style={{ fontSize: '24px', margin: '10px 0' }}>🪖 {data.armies}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
}