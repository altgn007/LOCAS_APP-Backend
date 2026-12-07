import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, LessThan, Repository } from 'typeorm';
import { Comment } from '../comments/comment.entity.js';
import { FriendsService } from '../friends/friends.service.js';
import { VenuesService } from '../venues/venues.service.js';
import {
  type CreatePostDto,
  type FeedQuery,
  type ListPostsQuery,
  type PostDto,
  toPostDto,
  type UpdatePostDto,
} from './dto/post.dto.js';
import { Post } from './post.entity.js';

const WITH_RELATIONS = { author: true, venue: true } as const;

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post) private readonly posts: Repository<Post>,
    @InjectRepository(Comment) private readonly comments: Repository<Comment>,
    private readonly venues: VenuesService,
    private readonly friends: FriendsService,
  ) {}

  /** Posts by you and your friends, newest first. */
  async feed(userId: number, query: FeedQuery): Promise<Post[]> {
    const authors = [userId, ...(await this.friends.friendIds(userId))];
    return this.posts.find({
      where: {
        authorId: In(authors),
        ...(query.beforeId ? { id: LessThan(query.beforeId) } : {}),
      },
      relations: WITH_RELATIONS,
      order: { id: 'DESC' },
      take: query.limit,
    });
  }

  /** Maps posts to DTOs with their comment counts, in one extra query. */
  async toDtos(posts: Post[]): Promise<PostDto[]> {
    if (posts.length === 0) return [];
    const rows = await this.comments
      .createQueryBuilder('c')
      .select('c.postId', 'postId')
      .addSelect('COUNT(*)::int', 'count')
      .where('c.postId IN (:...ids)', { ids: posts.map((p) => p.id) })
      .groupBy('c.postId')
      .getRawMany<{ postId: number; count: number }>();
    const counts = new Map(rows.map((r) => [r.postId, r.count]));
    return posts.map((p) => toPostDto(p, counts.get(p.id) ?? 0));
  }

  async create(authorId: number, dto: CreatePostDto): Promise<Post> {
    await this.venues.findById(dto.venueId); // 404 for an unknown venue
    const saved = await this.posts.save(
      this.posts.create({
        authorId,
        venueId: dto.venueId,
        caption: dto.caption,
        photoUrl: dto.photoUrl ?? null,
      }),
    );
    return this.findById(saved.id);
  }

  list(query: ListPostsQuery): Promise<Post[]> {
    const where: FindOptionsWhere<Post> = {};
    if (query.venueId) where.venueId = query.venueId;
    if (query.authorId) where.authorId = query.authorId;
    if (query.beforeId) where.id = LessThan(query.beforeId);
    return this.posts.find({
      where,
      relations: WITH_RELATIONS,
      order: { id: 'DESC' },
      take: query.limit,
    });
  }

  async findById(id: number): Promise<Post> {
    const post = await this.posts.findOne({
      where: { id },
      relations: WITH_RELATIONS,
    });
    if (!post) throw new NotFoundException('Post not found.');
    return post;
  }

  async update(id: number, userId: number, dto: UpdatePostDto): Promise<Post> {
    const post = await this.findOwned(id, userId);
    post.caption = dto.caption;
    await this.posts.save(post);
    return post;
  }

  async remove(id: number, userId: number): Promise<void> {
    await this.posts.remove(await this.findOwned(id, userId));
  }

  private async findOwned(id: number, userId: number): Promise<Post> {
    const post = await this.findById(id);
    if (post.authorId !== userId) {
      throw new ForbiddenException('You can only change your own posts.');
    }
    return post;
  }
}
