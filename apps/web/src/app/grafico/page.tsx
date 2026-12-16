import { RoundChart, RoundShare } from "@/components/RoundChart";
import { SeasonSelect } from "@/components/SeasonSelect";
import { api, loadSeasons } from "@/lib/api";
import type { RoundChart as RoundChartData } from "@/lib/types";
import { Actions, Empty, PageTitle, Panel, PanelHead, SectionTitle } from "@/styles/ui";

export const metadata = { title: "Gráfico por rodada" };

export default async function RoundPage({ searchParams }: { searchParams: Promise<{ temporada?: string }> }) {
  const params = await searchParams;
  try {
    const seasons = await loadSeasons();
    const selected = seasons.find((season) => season.code === params.temporada) ?? seasons.find((season) => season.isCurrent) ?? seasons[0];
    if (!selected) {
      return (
        <Panel $top $pad>
          <PageTitle>Gráfico por rodada</PageTitle>
          <Empty>Nenhuma temporada cadastrada.</Empty>
        </Panel>
      );
    }
    const chart = await api<RoundChartData>(`/rounds?season=${encodeURIComponent(selected.code)}`);

    return (
      <Panel $top>
        <PanelHead>
          <SectionTitle>Gráfico por rodada</SectionTitle>
          <Actions>
            <RoundShare seasonName={chart.season.name} rounds={chart.rounds} players={chart.players} />
            <SeasonSelect seasons={seasons} value={chart.season.code} path="/grafico" />
          </Actions>
        </PanelHead>
        <RoundChart seasonName={chart.season.name} rounds={chart.rounds} players={chart.players} />
      </Panel>
    );
  } catch {
    return (
      <Panel $top $pad>
        <PageTitle>O gráfico ainda não respondeu</PageTitle>
        <Empty>Confira se a API está no ar e atualize a página.</Empty>
      </Panel>
    );
  }
}
