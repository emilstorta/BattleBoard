<template>
  <v-container class="max-w-4xl mx-auto py-6">
    <v-card class="p-4">
      <h2 class="text-2xl font-semibold mb-4">Spillere</h2>
      <v-form @submit.prevent="onAddPlayer" ref="formRef">
        <v-text-field v-model="newPlayerName" label="Ny spiller navn" required></v-text-field>
        <v-btn type="submit" color="primary" class="mb-4">Tilføj spiller</v-btn>
      </v-form>
      <v-list>
        <v-list-item v-for="player in players" :key="player.id" class="flex items-center justify-between">
          <div class="flex-1">
            <v-text-field v-model="player.name" @change="onUpdatePlayer(player)" dense hide-details></v-text-field>
          </div>
          <v-btn icon color="red" @click="onDeletePlayer(player.id)">
            <v-icon>mdi-delete</v-icon>
          </v-btn>
        </v-list-item>
      </v-list>
    </v-card>
  </v-container>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { usePlayers } from '../stores/usePlayers'

export default defineComponent({
  setup() {
    const playersStore = usePlayers()
    const players = playersStore.players
    const newPlayerName = ref('')
    const formRef = ref()

    onMounted(async () => {
      await playersStore.fetchPlayers()
      playersStore.subscribeRealtime()
    })

    async function onAddPlayer() {
      if (!newPlayerName.value.trim()) return
      await playersStore.addPlayer({ name: newPlayerName.value.trim() })
      newPlayerName.value = ''
      formRef.value.resetValidation()
    }

    async function onUpdatePlayer(player: any) {
      if (!player.name.trim()) return
      await playersStore.updatePlayer(player.id, { name: player.name.trim() })
    }

    async function onDeletePlayer(id: string) {
      if (confirm('Er du sikker på at slette denne spiller?')) {
        await playersStore.deletePlayer(id)
      }
    }

    return {
      players,
      newPlayerName,
      onAddPlayer,
      onUpdatePlayer,
      onDeletePlayer,
      formRef
    }
  }
})
</script>
