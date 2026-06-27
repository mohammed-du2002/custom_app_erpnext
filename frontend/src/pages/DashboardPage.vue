<script setup>
import HeroSection from '@/components/hero/HeroSection.vue'
import KPICards from '@/components/kpi/KPICards.vue'
import ZatcaStatusWidget from '@/components/zatca/ZatcaStatusWidget.vue'
import RetailOperationsWidget from '@/components/retail/RetailOperationsWidget.vue'
import ModuleCards from '@/components/modules/ModuleCards.vue'
import AnalyticsSection from '@/components/analytics/AnalyticsSection.vue'
import ActivityFeed from '@/components/activity/ActivityFeed.vue'
</script>

<template>
  <div class="space-y-6 lg:space-y-8 pb-12">
    <HeroSection />
    <KPICards />
    <ZatcaStatusWidget />
    <RetailOperationsWidget />
    <ModuleCards />
    <AnalyticsSection />
    <ActivityFeed />
  </div>
</template>
