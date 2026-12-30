export enum PropertiesEndpoints {
  Get_Properties = '/properties',
  Get_Property = '/properties/:propertyId',
  // Admin review endpoints
  Review_Property = '/admin/review/property/:propertyId',
  // Wishlist endpoints (v2)
  Get_Wishlist = '/users/me/wishlist',
  Add_Property_To_Wishlist = '/properties/:propertyId/wishlist',
  Remove_Property_From_Wishlist = '/properties/:propertyId/wishlist',
}
