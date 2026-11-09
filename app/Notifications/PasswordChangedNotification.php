<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PasswordChangedNotification extends Notification
{
    use Queueable;

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $time = now()->timezone('Asia/Jakarta')->translatedFormat('d F Y, H:i') . ' WIB';

        return (new MailMessage)
            ->subject('Keamanan Akun: Password FloristGo Berhasil Diubah')
            ->greeting('Halo, ' . ($notifiable->name ?? 'Pelanggan FloristGo') . '!')
            ->line('Kami ingin memberitahukan bahwa kata sandi untuk akun FloristGo Anda (' . $notifiable->email . ') telah berhasil diperbarui pada ' . $time . '.')
            ->line('Jika Anda yang melakukan perubahan ini, Anda dapat mengabaikan pesan ini. Akun Anda kini terlindungi dengan kata sandi baru.')
            ->action('Masuk ke Akun FloristGo', url('/login'))
            ->line('PENTING: Jika Anda TIDAK merasa mengubah kata sandi akun Anda, segera lakukan reset kata sandi atau hubungi tim dukungan FloristGo untuk mengamankan akun Anda.')
            ->salutation('Salam hangat,' . "\n" . 'Tim Keamanan FloristGo');
    }
}

