"use client"

import * as React from "react"
import { Building2Icon, ChevronDown, CreditCardIcon, WalletIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function BusinessBranch() {
  const [business, setBusiness] = React.useState("card")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="cursor-pointer flex gap-[9px] p-[4px] py-[8px] border border-[#E6EAED] rounded-[8px] ring-0 hover:bg-white">
            <img
                src="https://github.com/shadcn.png"
                alt="shadcn"
                className="h-[16px] w-auto rounded=[4px]"
            />
            <span className="text-[#212B36] text-md font-regular">Freshmart</span>
            <ChevronDown className="hover:text-[#212B36]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-48 bg-white border-0 text-[#646B72]">

        <DropdownMenuGroup>
          <DropdownMenuLabel>Switch to business</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={business}
            onValueChange={setBusiness}
          >
            <DropdownMenuRadioItem value="card">
              <CreditCardIcon />
              Credit Card
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="paypal">
              <WalletIcon />
              PayPal
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="bank">
              <Building2Icon />
              Bank Transfer
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
