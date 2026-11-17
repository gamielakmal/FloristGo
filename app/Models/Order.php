<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_number',
        'user_id',
        'customer_name',
        'customer_email',
        'customer_phone',
        'shipping_address',
        'total_price',
        'status',
        'notes',
    ];

    protected $appends = [
        'payment_method',
        'selected_bank',
    ];

    public function getPaymentMethodAttribute(): string
    {
        if ($this->notes && preg_match('/\[Metode Pembayaran:\s*([A-Z0-9_]+)\]/i', $this->notes, $matches)) {
            $val = strtolower($matches[1]);
            if (str_starts_with($val, 'bank_')) {
                return 'bank_transfer';
            }
            return $val;
        }
        return 'qris';
    }

    public function getSelectedBankAttribute(): ?string
    {
        if ($this->notes && preg_match('/\[Metode Pembayaran:\s*BANK_([A-Z0-9]+)\]/i', $this->notes, $matches)) {
            return strtolower($matches[1]);
        }
        return null;
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    /**
     * Membatalkan seluruh pesanan pending yang telah melewati batas 24 jam dan mengembalikan stok.
     * Catatan: Pesanan COD tidak dibatalkan otomatis karena dibayar saat kurir tiba.
     */
    public static function cancelExpiredPendingOrders(): void
    {
        $expiredOrders = static::with('items.product')
            ->where('status', 'pending')
            ->where('created_at', '<=', now()->subHours(24))
            ->get();

        foreach ($expiredOrders as $order) {
            if ($order->payment_method === 'cod') {
                continue;
            }

            $order->status = 'cancelled';
            $order->save();

            foreach ($order->items as $item) {
                if ($item->product) {
                    $item->product->increment('stock', $item->quantity);
                }
            }
        }
    }
}
