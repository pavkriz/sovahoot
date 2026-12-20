<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { randomAvatar } from '../../shared/avatars'
import AvatarPicker from '../components/AvatarPicker.vue'
import QrCode from '../components/QrCode.vue'
import { forgetPlayer, loadPlayer, savePlayer } from '../session'

const route = useRoute()
const router = useRouter()

const existing = loadPlayer()
const pin = ref(typeof route.query.pin === 'string' ? route.query.pin : (existing?.pin ?? ''))
const nickname = ref(existing?.nickname ?? '')
const avatar = ref(existing?.avatar ?? randomAvatar())
const localError = ref('')

const errorTexts: Record<string, string> = {
  nickname_taken: 'Tohle jméno už někdo ve hře používá. Zvol si jiné.',
  invalid_nickname: 'Jméno musí mít 1 až 20 znaků.',
  not_allowed: 'Hru s tímto PINem se nepodařilo najít.',
  game_over: 'Tahle hra už skončila. Počkej, až moderátor spustí novou, a zkus to znovu.',
  unknown_pin: 'Hra s tímto PINem neexistuje.',
}
const error = computed(() => localError.value || (typeof route.query.error === 'string' ? errorTexts[route.query.error] ?? '' : ''))

async function submit() {
  localError.value = ''
  const p = pin.value.trim()
  const n = nickname.value.trim()
  if (!/^\d{4,6}$/.test(p)) {
    localError.value = 'PIN má 4 až 6 číslic.'
    return
  }
  if (n.length === 0 || n.length > 20) {
    localError.value = 'Jméno musí mít 1 až 20 znaků.'
    return
  }
  // A rejected nickname means the old identity must not be reused.
  if (route.query.error === 'nickname_taken' || route.query.error === 'invalid_nickname') forgetPlayer()
  savePlayer(n, p, avatar.value)
  await router.push('/play')
}
</script>

<template>
  <main class="screen center">
    <div class="logo">
      <span class="emoji">🦉</span> Sovahoot
      <small>kvíz pro chytré sovy</small>
    </div>
    <form class="card stack" style="max-width: 460px" @submit.prevent="submit">
      <input
        v-model="pin"
        data-testid="pin-input"
        inputmode="numeric"
        pattern="[0-9]*"
        maxlength="6"
        placeholder="PIN hry"
        autocomplete="off"
        aria-label="PIN hry"
      />
      <input
        v-model="nickname"
        data-testid="nickname-input"
        maxlength="20"
        placeholder="Jméno"
        autocomplete="off"
        aria-label="Jméno"
      />
      <AvatarPicker v-model="avatar" />
      <p v-if="error" class="error" data-testid="join-error">{{ error }}</p>
      <button class="primary" type="submit" data-testid="join-button">Vstoupit do hry</button>
    </form>
    <p class="row" style="margin-top: 2rem; gap: 1.5rem">
      <router-link to="/host">Jsem moderátor</router-link>
      <router-link to="/history">Historie výsledků</router-link>
    </p>
    <div class="qr-hint">
      <QrCode size="min(440px, 40vw, 50vh)" />
      <p>Naskenuj a hraj</p>
    </div>
  </main>
</template>

<style scoped>
.qr-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 1rem;
}
.qr-hint p {
  margin: 0.5rem 0 0;
  opacity: 0.85;
}
/* On a phone the player is already here and has nothing to scan it with. */
@media (max-width: 600px) {
  .qr-hint {
    display: none;
  }
}
</style>
