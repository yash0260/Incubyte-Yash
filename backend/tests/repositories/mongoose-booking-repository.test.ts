import { BookingModel } from '../../src/models/booking.js';
import { EventModel } from '../../src/models/event.js';
import { UserModel } from '../../src/models/user.js';
import { MongooseBookingRepository } from '../../src/repositories/mongoose-booking-repository.js';

describe('MongooseBookingRepository transaction rollback', () => {
  it('restores reserved seats when booking insertion fails', async () => {
    const user = await UserModel.create({
      name: 'Rollback User',
      email: 'rollback-user@example.com',
      passwordHash: 'not-used-in-this-test',
      role: 'USER',
    });
    const event = await EventModel.create({
      eventCode: 'BOOK-ROLLBACK',
      name: 'Rollback Event',
      venue: 'Test Venue',
      category: 'CONCERT',
      startsAt: new Date(Date.now() + 3_600_000),
      ticketPricePaise: 12500,
      seatsAvailable: 2,
    });
    const repository = new MongooseBookingRepository(EventModel, BookingModel);
    const insertionFailure = jest
      .spyOn(BookingModel, 'create')
      .mockRejectedValueOnce(new Error('simulated booking insert failure'));

    try {
      await expect(
        repository.reserveAndCreate({
          eventId: event._id.toString(),
          userId: user._id.toString(),
          tickets: 1,
          now: new Date(),
        }),
      ).rejects.toThrow('simulated booking insert failure');
    } finally {
      insertionFailure.mockRestore();
    }

    await expect(
      EventModel.findById(event._id).select('seatsAvailable').lean().exec(),
    ).resolves.toMatchObject({
      seatsAvailable: 2,
    });
    await expect(BookingModel.countDocuments({ event: event._id }).exec()).resolves.toBe(0);
  });
});
