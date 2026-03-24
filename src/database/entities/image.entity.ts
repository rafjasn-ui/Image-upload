import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';


@Entity()
export class Image {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string;

    @Column()
    width: number;

    @Column()
    height: number;

    @Column()
    url: string;
}