export interface PostImages {
  portrait: string[]
  landscape: string[]
}

export default interface Post {
  id: number
  author: string
  title: string
  dateAdded: string
  // The API used to wrap the image set in an array; it now returns a plain object.
  images: PostImages | PostImages[]
  likes: number
}
