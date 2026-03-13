export type Service = {
  id: number
  name: string
  price: string
  description: string
  duration: string
  icon: 'scissors'
}

export const SERVICES: Service[] = [
  {
    id: 1,
    name: 'Haircut',
    price: '$25',
    description: 'Classic or modern cut tailored to your style.',
    duration: '30 min',
    icon: 'scissors',
  },
  {
    id: 2,
    name: 'Haircut + Beard Trim',
    price: '$35',
    description: 'Full cut with a clean beard shape-up.',
    duration: '45 min',
    icon: 'scissors',
  },
  {
    id: 3,
    name: 'Beard Trim Only',
    price: '$15',
    description: 'Shape and define your beard to perfection.',
    duration: '20 min',
    icon: 'scissors',
  },
  {
    id: 4,
    name: 'Kids Cut (12 & under)',
    price: '$18',
    description: 'Gentle, precise cuts for the little ones.',
    duration: '30 min',
    icon: 'scissors',
  },
  {
    id: 5,
    name: 'Line Up / Edge Up',
    price: '$15',
    description: 'Sharp edges and clean lines.',
    duration: '15 min',
    icon: 'scissors',
  },
  {
    id: 6,
    name: 'Shampoo + Cut',
    price: '$30',
    description: 'Wash, cut, and style included.',
    duration: '45 min',
    icon: 'scissors',
  },
  {
    id: 7,
    name: 'Hot Towel Shave',
    price: '$25',
    description: 'Straight razor shave with hot towel treatment.',
    duration: '30 min',
    icon: 'scissors',
  },
]

