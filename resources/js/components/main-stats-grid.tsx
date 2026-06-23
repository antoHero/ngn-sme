import { ArrowDown, ArrowUp, FileText, Gift, RefreshCcw } from 'lucide-react';

export default function MainStatsGrid() {
    return (
        <div className="grid grid-cols-1 gap-3 px-4 py-4 md:grid-cols-3 md:px-8 md:pt-0 md:pb-5">
            <div className="flex items-center gap-2 rounded-md bg-[#FE9F43] p-[20px]">
                <div className="rounded-md bg-white p-[10px]">
                    <Gift className="size-8 text-[#FE9F43]" />
                </div>

                <div>
                    <div className="font-regular text-[14px] leading-tight tracking-wide text-[#F9FAFB] capitalize">
                        Today’s Revenue
                    </div>
                    <div className="flex items-center gap-4 text-xl font-bold text-white">
                        <span className="text-[18px]">$27,100</span>
                        <span className="flex w-[54px] items-center justify-center gap-1 rounded-[5px] bg-[#EEFAF1] px-[4px] py-[6px] text-[10px] text-[#3EB780]">
                            <ArrowUp className="h-[12px] w-[12px]" /> -22%
                        </span>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-2 rounded-md bg-[#0E9384] p-[20px]">
                <div className="rounded-md bg-white p-[10px]">
                    <FileText className="size-8 text-[#0E9384]" />
                </div>

                <div>
                    <div className="font-regular text-[14px] leading-tight tracking-wide text-[#F9FAFB] capitalize">
                        Total sales
                    </div>
                    <div className="flex items-center gap-4 text-xl font-bold text-white">
                        <span className="text-[18px]">$27,100</span>
                        <span className="flex w-[54px] items-center justify-center gap-1 rounded-[5px] bg-[#EEFAF1] px-[4px] py-[6px] text-[10px] text-[#3EB780]">
                            <ArrowUp className="h-[12px] w-[12px]" /> -22%
                        </span>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-2 rounded-md bg-[#092C4C] p-[20px]">
                <div className="rounded-md bg-white p-[10px]">
                    <RefreshCcw className="size-8 text-[#092C4C]" />
                </div>

                <div>
                    <div className="font-regular text-[14px] leading-tight tracking-wide text-[#F9FAFB] capitalize">
                        Total purchase
                    </div>
                    <div className="flex items-center gap-4 text-xl font-bold text-white">
                        <span className="text-[18px]">$27,100</span>
                        <span className="flex w-[54px] items-center justify-center gap-1 rounded-[5px] bg-[#EEFAF1] px-[4px] py-[6px] text-[10px] text-[#FF0000]">
                            <ArrowDown className="h-[12px] w-[12px]" /> -22%
                        </span>
                    </div>
                </div>
            </div>
            {/* {stats.map((s) => {
                        const backgroundColor = 'bg-[' + s.color + ']';
                        console.log(backgroundColor);

                        return (
                            <div
                                key={s.label}
                                className={cn(
                                    'flex gap-2 items-center rounded-sm border border-slate-200 p-4 text-slate-800',
                                    backgroundColor,
                                )}
                            >
                                <div className={`"p-[10px] rounded-md bg-white text-[${backgroundColor}]"`}>
                                {s.icon}
                                </div>

                                <div>
                                    <div className="mb-1 text-xs leading-tight font-bold tracking-wide text-slate-400 uppercase">
                                        {s.label}
                                    </div>
                                    <div className="text-xl font-black md:text-2xl">
                                        {s.val}
                                    </div>
                                    <div className="mt-1 text-xs opacity-60">
                                        {s.sub}
                                    </div>
                                </div>
                            </div>
                        );
                    })} */}
        </div>
    );
}
