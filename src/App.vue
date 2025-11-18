<template>
  <v-app>
    <v-app-bar app color="primary" dark>
      <v-toolbar-title>LAN Party Challenge</v-toolbar-title>
      <v-spacer></v-spacer>
      <v-btn text to="/">Dashboard</v-btn>
      <v-btn text to="/players">Spillere</v-btn>
      <v-btn text to="/challenges">Udfordringer</v-btn>
      <v-btn text to="/start">Start Udfordring</v-btn>
      <v-btn text to="/results">Resultater</v-btn>
      <v-btn text to="/history">Historik</v-btn>
    </v-app-bar>
    <v-main class="p-4">
      <router-view />
    </v-main>
  </v-app>
</template>

<script lang="ts">
export default {
  name: 'App'
}
</script>
