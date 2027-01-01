export enum BullionEndpoints {
  Get_Admin_Listings = '/admin/listings',
  Create_Admin_Listing = '/admin/listings',
  Review_Admin_Listing = '/admin/listings/:idOrSlug/review',
  Publish_Spot_Nav = '/admin/listings/:idOrSlug/publish-spot-nav',
  Add_Listing_Photos = '/admin/listings/:idOrSlug/photos',
  Delete_Listing_Photo = '/admin/listings/:idOrSlug/photos/:photoId',
  Get_Spot_Price = '/spot-prices/:metal',
}
