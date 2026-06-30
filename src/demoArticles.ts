export interface DemoArticle {
  id: string;
  title: string;
  category: string;
  snippet: string;
  text: string;
}

export const DEMO_ARTICLES: DemoArticle[] = [
  {
    id: "climate-change",
    title: "Global Climate Crisis Spikes as Temperatures Hit Historic Highs",
    category: "Climate",
    snippet: "Reports warn of an alarming warming trend with catastrophic weather events unless immediate fossil fuel cuts are made...",
    text: `ALARMING CLIMATE UPDATE: Scientists have confirmed that global average temperatures in recent years have reached record-breaking highs, representing an unprecedented spike in the global warming trend. According to climate crisis groups, this spike is causing a series of alarming extreme weather events globally, from intense heatwaves to rapid sea level rise.

Activists are raising the alarm over global inaction, demanding absolute zero greenhouse gas emissions and complete fossil fuel shutdowns by 2025. They warn that the 2015 Paris Agreement has failed to deliver its promises and that we are heading toward a catastrophic biosphere collapse without emergency interventions. Opponents of radical energy reforms claim that these alarms are exaggerations, but the scientific consensus remains robustly united behind the latest temperature models.`
  },
  {
    id: "economy-inflation",
    title: "Inflation Disaster Continues to Burden Families with Soaring Costs",
    category: "Economy",
    text: `ECONOMIC FLASHPOINT: Persistent federal budget deficits and government spending have fueled a major national crisis, driving the U.S. National Debt past a staggering $34 trillion. Families are struggling under the weight of soaring costs for basic groceries, housing, and utilities.

Critics argue that federal spending policies have triggered a painful, skyrocketing inflation disaster, claiming that cumulative inflation has topped 20% in recent years. In response to the crisis, the Federal Reserve raised interest rates in 2023 to a painful 22-year high range of 5.25%-5.50% to curb consumer spending. While official bureaus claim that inflation is finally cooling down to 2.5%, working-class families on the ground see little relief from high prices, leading to severe political debates heading into the next election cycles.`,
    snippet: "Families suffer under soaring costs as federal debt exceeds $34T and interest rates remain at a painful 22-year high..."
  },
  {
    id: "public-health",
    title: "WHO Confirms End of Emergency Phase, While Regulators Defend Safety Standards",
    category: "Health",
    snippet: "The World Health Organization ends emergency status while CDC and FDA defend vaccine safety trials from skepticism...",
    text: `PUBLIC HEALTH REPORT: The World Health Organization (WHO) has officially announced that COVID-19 is no longer classified as a public health emergency of international concern, marking the formal end of the emergency phase of the pandemic that began in early 2020. Despite this positive milestone, health regulators emphasize that continuous monitoring is critical as the virus continues to evolve.

Simultaneously, the FDA and CDC have released a joint statement defending national immunization and vaccine safety standards. Amidst persistent public skepticism and claims on social media that modern vaccines are released to the public without adequate safety trials or long-term checks, regulators clarified that all public health vaccines undergo highly structured, multi-phase clinical trials on tens of thousands of participants to verify both safety and efficacy.`
  }
];
