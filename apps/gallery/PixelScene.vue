<script setup lang="ts">
defineProps<{ scene: string }>()
</script>

<template>
  <svg viewBox="0 0 240 96" class="pixel-scene" :class="scene" shape-rendering="crispEdges" aria-hidden="true">
    <template v-if="scene === 'tomato'">
      <path fill="#e6edcf" d="M0 0h240v96H0z"/>
      <path fill="#fcfae6" d="M20 13h8V9h16v4h10v7H20z M172 18h9v-5h17v5h9v7h-35z"/>
      <path fill="#b3c58b" d="M0 56h18V43h25v-9h25v10h24v14h35v-8h30V37h21v9h29v11h33v39H0z"/>
      <path fill="#8ea769" d="M0 73h34v-8h45v9h84V64h39v8h38v24H0z"/>
      <path fill="#dec293" d="M117 65h14v11h8v10h12v10h-43V84h9z"/>
      <path fill="#744b36" d="M92 32h12v-8h36v8h12v11h7v23h-7v10H99V65h-7z"/>
      <path fill="#b64c39" d="M96 35h12v-8h29v8h12v10h7v18h-7v10h-43V63H96z"/>
      <path fill="#d46c4b" d="M101 35h9v-5h19v6h-18v13h-10z"/>
      <path fill="#426240" d="M120 12h7v15h13v5h-12l-8 7v-9h-13v-5h13z"/>
      <path fill="#7b9b53" d="M120 15h-8v-5h-8v8h8v5h9z M127 18h10v-5h9v7h-9v5h-10z"/>
      <path fill="#f7d8a5" d="M116 52h15v21h-15z M102 45h7v9h-7z M139 45h7v9h-7z"/>
      <path fill="#6c4939" d="M120 56h7v17h-7z"/>
      <path fill="#6f8052" d="M21 56h3v28h-3z M52 63h3v27h-3z M186 52h3v34h-3z M215 62h3v27h-3z"/>
      <path fill="#426240" d="M21 62h-8v-4h8z M24 67h8v-4h-8z M52 70h-8v-4h8z M55 76h7v-4h-7z M186 61h-8v-4h8z M189 67h8v-4h-8z M215 72h-8v-4h8z M218 77h7v-4h-7z"/>
      <path fill="#c35c42" d="M13 66h7v7h-7z M27 70h7v8h-7z M43 75h8v8h-8z M60 79h7v8h-7z M177 65h8v8h-8z M194 71h8v8h-8z M205 76h8v8h-8z M221 81h7v8h-7z"/>
      <path fill="#f0bb7b" d="M14 67h2v2h-2z M28 71h2v2h-2z M178 66h2v2h-2z M206 77h2v2h-2z"/>
    </template>
    <template v-else-if="scene === 'meadow' || scene === 'gameboy'">
      <path class="sky" d="M0 0h240v96H0z" />
      <path class="cloud" d="M22 18h12v-4h18v4h10v7H22z M158 13h10V9h16v4h12v7h-38z" />
      <path class="hill-back" d="M0 61h18v-8h20v-9h24v8h28v9h20v-6h25v-9h22v-5h22v10h22v12h39v33H0z" />
      <path class="hill" d="M0 78h27v-8h24v-9h28v9h23v9h41v-8h36v7h61v18H0z" />
      <path class="path" d="M118 73h16v7h8v8h10v8h-41v-8h6z" />
      <path class="trunk" d="M36 53h5v30h-5z M190 43h5v36h-5z" />
      <path class="leaves" d="M28 43h20v10h6v12H22V53h6z M182 30h22v11h7v17h-37V41h8z" />
      <path class="leaf-light" d="M30 44h8v6h-8z M183 32h8v7h-8z" />
      <path class="house-outline" d="M99 44h9v-7h10v-7h14v7h9v7h10v36H99z" />
      <path class="roof" d="M99 44h9v-7h10v-7h14v7h9v7h10v8H99z" />
      <path class="wall" d="M105 52h40v27h-40z" />
      <path class="door" d="M119 62h11v17h-11z" />
      <path class="window" d="M109 57h6v7h-6z M135 57h6v7h-6z" />
      <path class="flowers" d="M17 85h3v3h-3z M57 79h3v3h-3z M78 87h3v3h-3z M170 86h3v3h-3z M212 81h3v3h-3z" />
    </template>
    <template v-else-if="scene === 'rpg'">
      <path fill="#26394b" d="M0 0h240v96H0z" /><path fill="#61838c" d="M0 67h17V55h17V42h13v-9h14v13h17v15h17v35H0z M150 70h15V50h18V35h12V20h12v24h14v14h19v38h-90z" />
      <path fill="#3c635d" d="M0 79h29V67h42v10h37v19H0z M140 80h28V68h40v9h32v19H140z" />
      <path fill="#e2c18b" d="M88 29h8v9h9v-9h8v9h14v-9h8v9h9v-9h8v49H88z" />
      <path fill="#aa8055" d="M87 47h66v5H87z M95 58h9v9h-9z M135 58h9v9h-9z M114 63h14v19h-14z" />
      <path fill="#785a45" d="M109 78h24v7h10v11H99V85h10z" /><path fill="#e5b55b" d="M119 8h3v22h-3z M122 8h17v9h-17z M27 19h3v3h-3z M173 12h3v3h-3z" />
      <path fill="#172b34" d="M38 68h6v20h-6z M31 62h20v10H31z M199 65h6v25h-6z M190 59h24v12h-24z" />
    </template>
    <template v-else-if="scene === 'cyber'">
      <path fill="#111629" d="M0 0h240v96H0z" /><path fill="#d6b6dd" d="M170 12h14v4h5v14h-5v5h-14v-5h-5V16h5z" />
      <path fill="#262b48" d="M0 37h28v59H0z M33 24h23v72H33z M63 48h20v48H63z M87 17h32v79H87z M126 43h25v53h-25z M158 49h30v47h-30z M195 33h22v63h-22z M222 21h18v75h-18z" />
      <path fill="#3a4260" d="M5 48h17v48H5z M91 34h21v62H91z M163 61h20v35h-20z" />
      <path fill="#e37ca8" d="M35 35h18v5H35z M35 44h3v23h-3z M69 56h6v13h-6z M197 45h16v4h-16z M227 28h8v16h-8z" />
      <path fill="#5bcdd3" d="M8 54h4v7H8z M16 54h4v7h-4z M96 44h4v6h-4z M105 44h4v6h-4z M96 55h4v6h-4z M105 55h4v6h-4z M133 50h12v4h-12z M166 68h12v5h-12z" />
      <path fill="#31364e" d="M0 88h240v8H0z" /><path fill="#5bcdd3" d="M0 88h48v2H0z M84 88h58v2H84z M199 88h41v2h-41z" />
    </template>
    <template v-else-if="scene === 'arcade'">
      <path fill="#181a35" d="M0 0h240v96H0z" />
      <path fill="#f5edc9" d="M21 17h2v2h-2z M48 51h2v2h-2z M68 24h3v3h-3z M163 19h3v3h-3z M203 41h2v2h-2z M220 15h2v2h-2z M154 69h2v2h-2z M86 74h2v2h-2z" />
      <path fill="#ed7161" d="M104 30h8v-9h16v9h8v14h7v12h-15v-9h-16v9H97V44h7z" />
      <path fill="#f7d16a" d="M113 31h14v13h-14z M108 59h9v8h-9z M123 59h9v8h-9z M112 70h16v9h-16z" />
      <path fill="#6366b4" d="M17 66h7v-6h7v6h7v8h-7v7h-7v-7h-7z M184 31h7v-6h7v6h7v8h-7v7h-7v-7h-7z" />
      <path fill="#383859" d="M0 90h240v6H0z" />
    </template>
    <template v-else>
      <path fill="#edf0fb" d="M0 0h240v96H0z" /><path fill="#d9def3" d="M0 78h240v18H0z" />
      <path fill="#8994bd" d="M64 25h92v47H64z M104 72h12v8h-12z M92 80h36v4H92z" /><path fill="#fafbff" d="M69 30h82v37H69z" />
      <path fill="#646fd1" d="M79 40h28v4H79z M79 49h53v3H79z M79 57h38v3H79z" />
      <path fill="#5a746a" d="M176 52h4v24h-4z M164 48h12v7h-12z M180 41h12v10h-12z M168 37h9v10h-9z" />
      <path fill="#c78673" d="M167 67h23v18h-23z" /><path fill="#b5bddb" d="M35 65h17v20H35z M52 69h6v10h-6z" />
    </template>
  </svg>
</template>
