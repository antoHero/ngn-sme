'use client';

import { Legend, RadialBar, RadialBarChart } from 'recharts';
import type { ChartConfig } from './ui/chart';
import { ChartContainer, ChartTooltip } from './ui/chart';

const style = {
    top: '50%',
    right: 0,
    transform: 'translate(0, -50%)',
    lineHeight: '24px',
  };

export default function RadialRetaileBarchart() {
    const chartConfig = {
        sales: {
            label: 'First Time',
            color: '#FE9F43',
        },
        purchase: {
            label: 'Return',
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
            <RadialBarChart
                style={{ width: '100%', maxWidth: '700px', maxHeight: '80vh', aspectRatio: 1.618 }}
                responsive
                cx="30%"
                barSize={14}
                data={chartData}
                >
                <RadialBar label={{ position: 'insideStart', fill: '#fff' }} background dataKey="uv" />
                <Legend iconSize={10} layout="vertical" verticalAlign="middle" wrapperStyle={style} />
                <ChartTooltip />
            </RadialBarChart>
        </ChartContainer>
    );
}
