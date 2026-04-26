<?php

namespace App\Events;

use App\Models\SurplusFood;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class SurplusFoodPosted implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public SurplusFood $surplusFood) {}

    public function broadcastOn(): array
    {
        return [new Channel('surplus-food')];
    }

    public function broadcastAs(): string
    {
        return 'surplus.posted';
    }

    public function broadcastWith(): array
    {
        return [
            'id'          => $this->surplusFood->id,
            'title'       => $this->surplusFood->title,
            'quantity'    => $this->surplusFood->quantity,
            'unit'        => $this->surplusFood->unit,
            'expiry_time' => $this->surplusFood->expiry_time,
            'lat'         => $this->surplusFood->lat,
            'lng'         => $this->surplusFood->lng,
            'restaurant'  => [
                'id'   => $this->surplusFood->restaurant->id,
                'name' => $this->surplusFood->restaurant->name,
            ],
        ];
    }
}
