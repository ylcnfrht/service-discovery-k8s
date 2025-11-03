import { Injectable } from '@nestjs/common';
import axios from 'axios';

interface User {
  id: number;
  name?: string;
}

@Injectable()
export class AppService {
  getHealth(): { status: string } {
    return { status: 'ok' };
  }

  async getOrders() {
    const orders = [
      { id: 101, userId: 1, total: 50 },
      { id: 102, userId: 2, total: 80 },
    ];

    const userServiceUrl = 'http://user-service:3001';
    const { data: users }: { data: User[] } = await axios.get<User[]>(`${userServiceUrl}/users`);

    return orders.map((order) => ({
      ...order,
      user: users.find((user) => user.id === order.userId),
    }));
  }
}
