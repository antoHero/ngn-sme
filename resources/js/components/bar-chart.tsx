'use client';

import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import type { ChartConfig } from './ui/chart';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from './ui/chart';

export default function RetaileBarchart() {
    const chartConfig = {
        sales: {
            label: 'Total Sales',
            color: '#FE9F43',
        },
        purchase: {
            label: 'Total Purchase',
            color: '#FFE3CB',
        },
    } satisfies ChartConfig;

    const chartData = [
        { month: 'January', sales: 186, purchase: 80 },
        { month: 'February', sales: 305, purchase: 200 },
        { month: 'March', sales: 237, purchase: 120 },
        { month: 'April', sales: 73, purchase: 190 },
        { month: 'May', sales: 209, purchase: 130 },
        { month: 'June', sales: 214, purchase: 140 },
        { month: 'July', sales: 214, purchase: 140 },
        { month: 'August', sales: 214, purchase: 140 },
        { month: 'September', sales: 214, purchase: 140 },
        { month: 'October', sales: 214, purchase: 140 },
        { month: 'November', sales: 214, purchase: 140 },
        { month: 'December', sales: 214, purchase: 140 },
    ];

    return (
        <ChartContainer
            config={chartConfig}
            className="min-h-[200px] w-full py-8 text-[#646B72]"
        >
            <BarChart
                accessibilityLayer
                responsive
                data={chartData}
            >
                <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                />
                <YAxis
                    width="auto"
                    niceTicks="snap125"
                    type="number"
                    fontSize="14px"
                    fontWeight="500"
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="sales" stackId="a"  fill="var(--color-sales)" radius={4}  />
                <Bar dataKey="purchase" stackId="a" fill="var(--color-purchase)" radius={4}  />
            </BarChart>
        </ChartContainer>
    );
}
