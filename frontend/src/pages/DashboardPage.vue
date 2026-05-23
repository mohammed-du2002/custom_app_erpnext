<script setup>
import { useLocale } from '@/composables/useLocale'
import HeroSection from '@/components/hero/HeroSection.vue'
import FavoritesBar from '@/components/favorites/FavoritesBar.vue'
import KPICards from '@/components/kpi/KPICards.vue'
import ModuleCards from '@/components/modules/ModuleCards.vue'
import AnalyticsSection from '@/components/analytics/AnalyticsSection.vue'
import ActivityFeed from '@/components/activity/ActivityFeed.vue'

const { t } = useLocale()
</script>

<template>
  <div class="space-y-6 lg:space-y-8 pb-12">
    <!-- Hero Section -->
    <HeroSection />

    <!-- Favorites / Quick Dock -->
    <FavoritesBar />

    <!-- Key Metrics / KPI Section -->
    <KPICards />

    <!-- Large Modules Sections -->
    <ModuleCards />

    <!-- Analytics Charts -->
    <AnalyticsSection />

    <!-- Recent Activity Feed -->
    <ActivityFeed />
  </div>
</template>
