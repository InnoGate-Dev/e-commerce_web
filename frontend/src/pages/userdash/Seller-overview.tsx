
import { ChartAreaInteractive } from "@/components/chart-area-interactive"
import { DataTable } from "@/components/data-table"
import { SectionCards } from "@/components/section-cards"


import data from "./data.json"

export default function SellerOverview() {

  return (
          <div className="flex flex-col gap-4 md:gap-6">
            <SectionCards />
            <div className="w-full">
              <ChartAreaInteractive />
            </div>
            <DataTable data={data} />
          </div>
        )
}
