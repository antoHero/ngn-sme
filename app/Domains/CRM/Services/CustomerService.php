<?php

declare(strict_types=1);

namespace App\Domains\CRM\Services;

use App\Domains\CRM\Models\CreditSale;
use App\Domains\CRM\Models\Customer;
use App\Shared\Services\BaseService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Str;

class CustomerService extends BaseService
{
    public function all(): Collection
    {
        return Customer::forBusiness($this->businessId)
            ->with('creditSales')
            ->orderBy('name')
            ->get();
    }

    /** @param array<string, mixed> $data */
    public function create(array $data): Customer
    {
        return Customer::create([
            'id' => Str::uuid(),
            'business_id' => $this->businessId,
            'name' => $data['name'],
            'phone' => $data['phone'] ?? null,
            'email' => $data['email'] ?? null,
            'address' => $data['address'] ?? null,
            'last_seen' => now(),
        ]);
    }

    /** Record a debt payment — reduces debt_amount and marks credit sales settled */
    public function recordPayment(Customer $customer, float $amount): Customer
    {
        $remaining = $amount;

        $unsettled = CreditSale::where('customer_id', $customer->id)
            ->where('settled', false)
            ->orderBy('sale_date')
            ->get();

        foreach ($unsettled as $cs) {
            if ($remaining <= 0) {
                break;
            }
            $apply = min($remaining, (float) $cs->owed);
            $cs->increment('paid', $apply);
            $cs->decrement('owed', $apply);
            if ($cs->owed <= 0) {
                $cs->update(['settled' => true]);
            }
            $remaining -= $apply;
        }

        $customer->decrement('debt_amount', min($amount, (float) $customer->debt_amount));

        return $customer->fresh();
    }
}
