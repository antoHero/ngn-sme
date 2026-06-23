import { Sparkles, X } from 'lucide-react';

export default function RetaileInsights({
    setShowBanner,
}: {
    setShowBanner: (showBanner: boolean) => void;
}) {
    return (
        <div className="px-4 py-4 md:px-8 md:pt-0 md:pb-6">
            <div className="rounded-[8px] bg-[#FCEFEA] p-[10px]">
                <div className="flex items-center justify-between">
                    <div className="flex space-x-1 text-[#FE9F43]">
                        <Sparkles className="mt-.4 size-4" />{' '}
                        <span className="text-[14px] font-extrabold">
                            Retaile insights
                        </span>
                    </div>
                    <div className="text-black">
                        <X
                            className="size-4 cursor-pointer"
                            onClick={() => setShowBanner(false)}
                        />
                    </div>
                </div>
                <ul className="font-regular text-[14px] text-[#646B72]">
                    <li>- Indomie Noodles is your top seller this month</li>
                    <li>- Customers owe you $7,500 in debt</li>
                    <li>- Today's revenue: $27,100</li>
                </ul>
            </div>
        </div>
    );
}
