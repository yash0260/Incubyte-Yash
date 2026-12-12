import { BookingModel } from '../../src/models/booking.js';
import { EventModel } from '../../src/models/event.js';
import { UserModel } from '../../src/models/user.js';
import { MongooseBookingRepository } from '../../src/repositories/mongoose-booking-repository.js';

interface CancellationRepository {
  cancelAndRestore(input: {
    bookingId: string;
    now: Date;
    userId: string;
  }): Promise<unknown>;
}

describe('MongooseBookingRepository cancellation transaction rollback', () => {
  it('restores the confirmed status when returning seats fails', async () => {
    const user = await UserModel.create({
      name: 'Cancellation Rollback User',
      email: 'cancellation-rollback-user@example.com',
      passwordHash: 'not-used-in-this-test',
      role: 'USER',
    });
    const event = await EventModel.create({
      eventCode: 'CANCEL-ROLLBACK',
      name: 'Cancellation Rollback Event',
      venue: 'Test Venue',
      category: 'CONFERENCE',
      startsAt: new Date(Date.now() + 3_600_000),
      ticketPricePaise: 12500,
      seatsAvailable: 8,
    });
    const booking = await BookingModel.create({
      user: user._id,
      event: event._id,
      tickets: 2,
      totalPricePaise: 25000,
      bookedAt: new Date(),
      status: 'CONFIRMED',
      cancelledAt: null,
    });
    const repository: CancellationRepository = new MongooseBookingRepository(
      EventModel,
      BookingModel,
    );
    const incrementFailure = jest
      .spyOn(EventModel, 'updateOne')
      .mockRejectedValueOnce(new Error('simulated seat increment failure'));

    try {
      await expect(
        repository.cancelAndRestore({
          bookingId: booking._id.toString(),
          userId: user._id.toString(),
          now: new Date(),
        }),
      ).rejects.toThrow('simulated seat increment failure');
    } finally {
      incrementFailure.mockRestore();
    }

    await expect(BookingModel.findById(booking._id).lean().exec()).resolves.toMatchObject({
      status: 'CONFIRMED',
      cancelledAt: null,
    });
    await expect(EventModel.findById(event._id).lean().exec()).resolves.toMatchObject({
      seatsAvailable: 8,
    });
  });
});
