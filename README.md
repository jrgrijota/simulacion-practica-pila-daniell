# Pila Daniell — Simulación Interactiva

Práctica de laboratorio simulada para **Física y Química de 4.º de ESO y Química de 2.º de Bachillerato**: el alumno
lija las láminas, llena los vasos, monta la pila Daniell (Zn | ZnSO₄ ‖ CuSO₄ | Cu) con un puente salino de KNO₃ y la
mide con un polímetro: voltaje sin puente y con puente, con los cables cambiados de lado, y corriente con una
resistencia de 100 Ω. En Bachillerato monta además las pilas Cu | Ag y Zn | Ag y las compara con los potenciales de
reducción.

Forma parte de la gama **Prácticas de laboratorio** de [simulaciencia.es](https://simulaciencia.es). De momento solo
está en español.

## Lo que deja ver y en la pizarra no se ve

- **«Lo que no se ve»:** los electrones avanzando (despacio) por los cables y la resistencia, los iones K⁺ y NO₃⁻
  cruzando el gel del puente y, con una lupa sobre cada lámina, el átomo que sale como ion y deja sus electrones
  (oxidación) y el ion que llega y los toma (reducción). La velocidad es proporcional a la corriente: con el
  voltímetro casi nada se mueve, y sin puente no se mueve nada.
- El voltaje no aparece hasta que el puente une los dos líquidos (0,00 V sin puente).
- La masa de cobre que se deposita y de cinc que se disuelve en 10 min con la corriente que está pasando.

## Qué ideas erróneas trabaja

- **«Los electrones cruzan el puente» / «el puente no hace falta»:** predicción antes de ponerlo y comprobación final.
- **«El cobre es siempre el polo +»:** frente a la plata, el cobre es el polo −.
- **«El voltaje depende del tamaño de la lámina»:** lámina pequeña de cinc: mismo voltaje, algo menos de corriente.
- **«Los electrones corren por el cable a gran velocidad»:** avanzan ~1 mm por hora.
- **«Los iones del puente reaccionan»:** compensan la carga, no reaccionan.
- **Errores de montaje:** láminas sin lijar (lectura baja que no se queda quieta), amperímetro sin resistencia
  (cortocircuito), cables al revés (signo), escala o borna equivocadas.

## Niveles

- **Guiada:** ocho pasos y un cuaderno en pantalla; el técnico revisa cada valor contra las lecturas estables que ha
  dado el polímetro y con qué montaje.
- **Libre (con guion en papel):** todo el material, sin comprobaciones.

## Química y circuito (`js/pila.js`)

Potenciales a 0,1 mol/L ajustados a lo que se mide en un instituto: Zn | Cu 1,09 V, Cu | Ag 0,42 V, Zn | Ag 1,51 V
(la tabla da 1,10, 0,46 y 1,56). Resistencia interna 316 Ω (2,61 mA con 100 Ω); con la lámina pequeña, 420 Ω.
El circuito se resuelve por nudos: cables, resistencia, polímetro (10 MΩ entre VΩ y COM, 1 Ω en la borna mA) y la pila.

## Enlace para clase

Parámetros: `nivel=guiada|libre`, `curso=eso|bach`, `fijo=1` (no deja cambiar nivel ni curso),
`tema=claro|oscuro|contraste`.

## Licencia

Código bajo la licencia de `LICENSE`; contenidos según `LICENSE-CONTENT.md`.
