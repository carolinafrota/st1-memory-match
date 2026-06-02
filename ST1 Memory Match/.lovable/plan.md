Substituir apenas o efeito de confetes da tela de vitória (`WinScreen`) em `src/components/screens/ResultScreens.tsx`, mantendo todo o resto do projeto intocado.

## Mudanças

**`src/components/screens/ResultScreens.tsx`**
- Remover o import de `canvas-confetti` e a função `fireConfetti()` baseada em burst.
- Substituir por uma função `fallingConfetti()` que cria um `<canvas>` em overlay (fixed, inset-0, pointer-events-none, z alto) e roda uma animação por 4 segundos via `requestAnimationFrame`, sem loop, removendo o canvas ao final.
- `WinScreen` passa a chamar `fallingConfetti()` no `useEffect` (em vez de `fireConfetti()`).

## Detalhes técnicos do efeito

- 80 partículas geradas uma vez no início:
  - `x`: aleatório em `[0, canvas.width]`
  - `y`: aleatório em `[-canvas.height, 0]` (entra escalonado pelo topo)
  - `size`: `6 + Math.random() * 6` (6–12 px)
  - `color`: sorteado de `["#ff7400", "#ffffff", "#333399", "#ffb347", "#4cffb0"]`
  - `shape`: `"rect"` ou `"circle"` (50/50)
  - `vy`: velocidade vertical lenta (~40–80 px/s)
  - `swayAmp`: amplitude lateral 15–40 px
  - `swayFreq`: 0.8–1.6 rad/s
  - `phase`: fase inicial aleatória
  - `rot`: rotação inicial aleatória
  - `vrot`: velocidade angular (-2 a 2 rad/s)
- Loop por `requestAnimationFrame`, com `dt` derivado de `performance.now()`:
  - `y += vy * dt`
  - `x = baseX + sin((t + phase) * swayFreq) * swayAmp` (oscilação senoidal suave)
  - `rot += vrot * dt`
  - Desenho: `ctx.translate(x, y); ctx.rotate(rot);` então `fillRect(-s/2, -s/2, s, s*0.6)` para retângulos ou `arc(0,0,s/2,0,2π)` para círculos.
- Sem loop / sem respawn: ao atingir 4000 ms, cancela o `rAF`, remove o canvas do DOM.
- Canvas dimensionado para `window.innerWidth/innerHeight` com `devicePixelRatio` para nitidez; listener de `resize` durante os 4s.
- Cleanup do `useEffect` cancela o rAF e remove o canvas caso o componente desmonte antes do término.

## Fora de escopo

- Nada mais é alterado: som de vitória (`playWin`), layout, textos, `LoseScreen`, dependências, estilos globais — tudo permanece como está.
- O pacote `canvas-confetti` não é desinstalado (ainda pode ser referenciado em outros lugares); apenas deixa de ser usado em `WinScreen`.
